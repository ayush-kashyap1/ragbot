from django.db import models
from pgvector.django import VectorField
import uuid


class ContentBlock(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    file = models.ForeignKey('storage.UploadedFile', on_delete=models.CASCADE, related_name='content_blocks')

    block_type = models.CharField(
        max_length=30,
        choices=[
            ('text_chunk', 'Text Chunk'),
            ('ocr_page', 'OCR Page'),
            ('image_caption', 'Image Caption'),
            ('table', 'Table'),
        ]
    )
    content = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    order_index = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['file', 'block_type']),
        ]


class VectorEmbedding(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    content_block = models.OneToOneField(ContentBlock, on_delete=models.CASCADE, related_name='embedding')
    embedding_model = models.CharField(max_length=100, default='nomic-embed-text:latest')
    model_version = models.CharField(max_length=50, blank=True)
    vector = VectorField(dimensions=768)
    created_at = models.DateTimeField(auto_now_add=True)