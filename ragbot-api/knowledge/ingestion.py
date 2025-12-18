import base64
import logging
import os
import tempfile

import pytesseract
import requests
from PIL import Image
from PyPDF2 import PdfReader
from django.conf import settings
from docx import Document
from knowledge.models import ContentBlock, VectorEmbedding
from storage.models import UploadedFile
from supabase import create_client

logger = logging.getLogger(__name__)


def ingest_file(uploaded_file: UploadedFile):
    from django.utils import timezone
    uploaded_file.status = 'processing'
    uploaded_file.processing_started_at = timezone.now()
    uploaded_file.save(update_fields=['status', 'processing_started_at'])

    temp_file_path = None
    try:
        temp_file_path = _download_from_supabase(uploaded_file)

        content_blocks = []
        if uploaded_file.file_type in ['pdf', 'txt', 'docx']:
            content_blocks = _extract_text(temp_file_path, uploaded_file.file_type)
        elif uploaded_file.file_type in ['png', 'jpg', 'jpeg']:
            content_blocks = _extract_image_meaning(temp_file_path, uploaded_file)

        for i, block in enumerate(content_blocks):
            content_block = ContentBlock.objects.create(
                file=uploaded_file,
                block_type=block['type'],
                content=block['content'],
                metadata=block.get('metadata', {}),
                order_index=i
            )
            embedding = _generate_embedding(block['content'])
            VectorEmbedding.objects.create(
                content_block=content_block,
                embedding_model=settings.EMBEDDING_MODEL,
                vector=embedding
            )

        uploaded_file.status = 'indexed'
        uploaded_file.indexed_at = timezone.now()
        uploaded_file.save(update_fields=['status', 'indexed_at'])

    except Exception as e:
        logger.error(f"Ingestion error for {uploaded_file.id}: {str(e)}")
        uploaded_file.status = 'failed'
        uploaded_file.error_log = str(e)
        uploaded_file.save(update_fields=['status', 'error_log'])
        raise
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.unlink(temp_file_path)


def _download_from_supabase(uploaded_file: UploadedFile):
    supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SECRET_KEY)
    response = supabase.storage.from_(uploaded_file.bucket).download(uploaded_file.storage_key)

    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(uploaded_file.name)[1]) as tmp:
        tmp.write(response)
        return tmp.name


def _extract_text(file_path: str, file_type: str):
    blocks = []

    if file_type == 'pdf':
        reader = PdfReader(file_path)
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text and text.strip():
                paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
                for para in paragraphs:
                    blocks.append({
                        'type': 'text_chunk',
                        'content': para,
                        'metadata': {'page': i + 1}
                    })

    elif file_type == 'txt':
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read()
            if text.strip():
                chunks = [c.strip() for c in text.split('\n\n') if c.strip()]
                for chunk in chunks:
                    blocks.append({'type': 'text_chunk', 'content': chunk})

    elif file_type == 'docx':
        doc = Document(file_path)
        text = '\n'.join([p.text for p in doc.paragraphs if p.text.strip()])
        if text.strip():
            chunks = [c.strip() for c in text.split('\n\n') if c.strip()]
            for chunk in chunks:
                blocks.append({'type': 'text_chunk', 'content': chunk})

    return blocks


def _extract_image_meaning(file_path: str, uploaded_file: UploadedFile):
    blocks = []

    try:
        text = pytesseract.image_to_string(Image.open(file_path))
        if text.strip():
            blocks.append({
                'type': 'ocr_page',
                'content': text,
                'metadata': {'source': 'tesseract_ocr'}
            })
    except Exception as e:
        logger.warning(f"OCR failed for {uploaded_file.name}: {str(e)}")

    try:
        with open(file_path, "rb") as f:
            encoded = base64.b64encode(f.read()).decode("utf-8")

        payload = {
            "model": settings.LLM_MODEL,
            "prompt": "Describe this image in detail for semantic search.",
            "images": [encoded]
        }
        response = requests.post(f"{settings.OLLAMA_HOST}/api/generate", json=payload, timeout=60)
        response.raise_for_status()
        caption = response.json().get("response", "").strip()
        if caption:
            blocks.append({
                'type': 'image_caption',
                'content': caption,
                'metadata': {'source': 'ollama_caption'}
            })
    except Exception as e:
        logger.warning(f"Captioning failed for {uploaded_file.name}: {str(e)}")

    return blocks


def _generate_embedding(text: str):
    payload = {
        "model": settings.EMBEDDING_MODEL,
        "input": text
    }
    response = requests.post(f"{settings.OLLAMA_HOST}/api/embed", json=payload, timeout=30)
    response.raise_for_status()
    return response.json()["embeddings"][0]
