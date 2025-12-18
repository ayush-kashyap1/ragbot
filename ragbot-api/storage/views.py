import hashlib
import logging
import os
import uuid

from django.conf import settings
from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from supabase import create_client
from user_auth.decorators import auth_required

from .models import UploadedFile

logger = logging.getLogger(__name__)


@auth_required
class FileListView(APIView):
    def get(self, request):
        page = int(request.GET.get('page', 1))
        page_size = min(int(request.GET.get('page_size', 20)), 100)
        file_type = request.GET.get('file_type', '').lower()

        files = UploadedFile.objects.filter(
            user=request.user,
            is_deleted=False
        ).order_by('-uploaded_at')

        if file_type:
            files = files.filter(file_type=file_type)

        start = (page - 1) * page_size
        end = start + page_size
        paginated_files = files[start:end]

        data = []
        for f in paginated_files:
            data.append({
                "id": str(f.id),
                "name": f.name,
                "file_type": f.file_type,
                "file_size": f.file_size,
                "uploaded_at": f.uploaded_at.isoformat(),
                "status": f.status,
                "error_log": f.error_log if f.status == 'failed' else None
            })

        return Response({
            "files": data,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": files.count()
            }
        }, status=status.HTTP_200_OK)


@auth_required
class FileUploadView(APIView):
    def post(self, request):
        files = request.FILES.getlist('files')
        if not files:
            return Response({"error": "No files provided"}, status=status.HTTP_400_BAD_REQUEST)

        uploaded_files = []
        errors = []

        supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SECRET_KEY)

        for file in files:
            if not self._is_valid_file(file):
                errors.append(f"Invalid file type or size: {file.name}")
                continue

            try:
                file_id = str(uuid.uuid4())
                ext = os.path.splitext(file.name)[1].lower()
                storage_key = f"{request.user.id}/{file_id}{ext}"

                file.seek(0)
                hasher = hashlib.sha256()
                for chunk in iter(lambda: file.read(4096), b""):
                    hasher.update(chunk)
                checksum = hasher.hexdigest()
                file.seek(0)

                if UploadedFile.objects.filter(checksum=checksum, user=request.user).exists():
                    errors.append(f"Duplicate file: {file.name}")
                    continue

                response = supabase.storage.from_(settings.SUPABASE_STORAGE_BUCKET_NAME).upload(
                    path=storage_key,
                    file=file.read(),
                    file_options={"content-type": file.content_type}
                )
                print(response)

                uploaded_file = UploadedFile.objects.create(
                    user=request.user,
                    bucket=settings.SUPABASE_STORAGE_BUCKET_NAME,
                    checksum=checksum,
                    name=file.name,
                    normalized_name=self._normalize_name(file.name),
                    file_type=ext[1:] if ext else 'bin',
                    mime_type=file.content_type,
                    file_size=file.size,
                    storage_key=storage_key,
                    status='uploaded'
                )
                uploaded_files.append(uploaded_file)

                self._trigger_ingestion(uploaded_file)

            except Exception as e:
                logger.error(f"Upload failed for {file.name}: {str(e)}")
                errors.append(f"Upload failed: {file.name}")

        if errors:
            return Response({"error": "; ".join(errors)}, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "message": f"{len(uploaded_files)} file(s) uploaded successfully",
            "file_ids": [str(f.id) for f in uploaded_files]
        }, status=status.HTTP_201_CREATED)

    def _is_valid_file(self, file):
        MAX_SIZE = 10 * 1024 * 1024
        if file.size > MAX_SIZE:
            return False

        valid_types = {'pdf', 'txt', 'docx', 'png', 'jpg', 'jpeg'}
        ext = os.path.splitext(file.name)[1][1:].lower()
        return ext in valid_types

    def _normalize_name(self, name):
        import re
        return re.sub(r'[^a-zA-Z0-9._-]', '_', name)[:255]

    def _trigger_ingestion(self, uploaded_file):
        from knowledge.ingestion import ingest_file
        try:
            ingest_file(uploaded_file)
        except Exception as e:
            logger.error(f"Ingestion failed for {uploaded_file.id}: {str(e)}")
            uploaded_file.status = 'failed'
            uploaded_file.error_log = str(e)
            uploaded_file.save(update_fields=['status', 'error_log'])


@auth_required
class FileDeleteView(APIView):
    def delete(self, request, file_id):
        try:
            with transaction.atomic():
                file_obj = UploadedFile.objects.select_for_update().get(
                    id=file_id,
                    user=request.custom_user,
                    is_deleted=False
                )

                supabase = create_client(
                    supabase_url=settings.SUPABASE_URL,
                    supabase_key=settings.SUPABASE_SECRET_KEY
                )
                delete_response = supabase.storage.from_(
                    file_obj.bucket
                ).remove([file_obj.storage_key])

                if isinstance(delete_response, dict) and delete_response.get('error'):
                    logger.warning(f"Supabase delete failed: {delete_response['error']}")

                file_obj.is_deleted = True
                file_obj.save(update_fields=['is_deleted', 'updated_at'])

                from knowledge.models import ContentBlock, VectorEmbedding

                content_blocks = ContentBlock.objects.filter(file=file_obj)
                content_block_ids = list(content_blocks.values_list('id', flat=True))

                if content_block_ids:
                    VectorEmbedding.objects.filter(
                        content_block_id__in=content_block_ids
                    ).delete()
                    content_blocks.delete()

                logger.info(f"File {file_id} deleted successfully for user {request.custom_user.id}")

            return Response({"message": "File deleted successfully"}, status=status.HTTP_200_OK)

        except UploadedFile.DoesNotExist:
            return Response(
                {"error": "File not found or already deleted"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            logger.error(f"File delete error: {str(e)}")
            return Response(
                {"error": "Failed to delete file. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
