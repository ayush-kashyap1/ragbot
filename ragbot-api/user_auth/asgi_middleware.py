from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.db import close_old_connections
from django.utils import timezone
from user_auth.utils import _hash_token

from .models import AccessToken


@database_sync_to_async
def get_user_from_token(token_hash: str):
    close_old_connections()
    now = timezone.now()
    try:
        token_obj = AccessToken.objects.select_related('user').get(
            token_hash=token_hash,
            expires_at__gt=now
        )
        return token_obj.user
    except AccessToken.DoesNotExist:
        return None


class TokenAuthASGIMiddleware:
    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        if scope["type"] == "websocket":
            query_string = scope.get("query_string", b"").decode("utf-8")
            query_params = parse_qs(query_string)
            token = query_params.get("token", [None])[0]

            if token:
                token_hash = _hash_token(token)
                scope["user"] = await get_user_from_token(token_hash)
            else:
                scope["user"] = None
            print(scope["user"])

        return await self.inner(scope, receive, send)
