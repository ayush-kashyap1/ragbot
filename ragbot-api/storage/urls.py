# storage/urls.py
from django.urls import path
from .views import FileUploadView, FileListView, FileDeleteView

urlpatterns = [
    path('upload/', FileUploadView.as_view(), name='file-upload'),
    path('files/', FileListView.as_view(), name='file-list'),
    path('files/<uuid:file_id>/', FileDeleteView.as_view(), name='file-delete'),
]