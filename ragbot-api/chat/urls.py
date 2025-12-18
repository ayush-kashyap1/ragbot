from django.urls import path
from .views import (
    ChatSessionListView,
    ChatSessionDetailView,
    SessionMessageListView,
    ChatMessageView
)

urlpatterns = [
    path('sessions/', ChatSessionListView.as_view(), name='session-list'),
    path('sessions/<uuid:session_id>/', ChatSessionDetailView.as_view(), name='session-detail'),
    path('sessions/<uuid:session_id>/messages/', SessionMessageListView.as_view(), name='session-messages'),
    path('sessions/<uuid:session_id>/message/', ChatMessageView.as_view(), name='chat-message'),
]