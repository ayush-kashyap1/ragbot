from django.urls import path, include

urlpatterns = [
    path('api/auth/', include('user_auth.urls')),
    path('api/storage/', include('storage.urls')),
    path('api/chat/',include('chat.urls')),
    path('api/rag/', include('trash.temp.urls')),

]