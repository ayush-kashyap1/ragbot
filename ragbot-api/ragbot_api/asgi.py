import os

from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ragbot_api.settings')

django_asgi_app = get_asgi_application()

from chat.consumers import ChatConsumer
from user_auth.asgi_middleware import TokenAuthASGIMiddleware
from django.urls import path

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": TokenAuthASGIMiddleware(
        URLRouter([
            path("ws/chat/<str:session_id>/", ChatConsumer.as_asgi()),
        ])
    ),
})
