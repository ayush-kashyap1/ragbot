import uuid

from django.db import models


class UploadedFile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey("user_auth.User", on_delete=models.CASCADE, db_index=True)
    bucket = models.CharField(max_length=100, default="uploads")
    checksum = models.CharField(max_length=64, db_index=True)
    name = models.CharField(max_length=255)
    normalized_name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=10)
    mime_type = models.CharField(max_length=100)
    file_size = models.BigIntegerField()
    storage_key = models.CharField(max_length=512, unique=True)

    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_deleted = models.BooleanField(default=False)
    processing_started_at = models.DateTimeField(null=True, blank=True)
    indexed_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('uploaded', 'Uploaded'),
            ('processing', 'Processing'),
            ('indexed', 'Indexed'),
            ('failed', 'Failed'),
        ],
        default='uploaded'
    )
    error_log = models.TextField(blank=True, null=True)

    class Meta:
        indexes = [
            models.Index(fields=['user', 'is_deleted']),
            models.Index(fields=['user', 'file_type']),
        ]
