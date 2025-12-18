import hashlib
import secrets
from datetime import timedelta

from django.conf import settings

ACCESS_TOKEN_LIFETIME = timedelta(
    minutes=int(getattr(settings, 'ACCESS_TOKEN_LIFETIME_MINUTES', 15))
)
REFRESH_TOKEN_LIFETIME = timedelta(
    days=int(getattr(settings, 'REFRESH_TOKEN_LIFETIME_DAYS', 7))
)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _generate_token() -> str:
    return secrets.token_urlsafe(64)


def _set_auth_cookies(response, access_token=None, refresh_token=None):
    if access_token:
        response.set_cookie(
            key='access_token',
            value=access_token,
            max_age=int(ACCESS_TOKEN_LIFETIME.total_seconds()),
            httponly=False,
            secure=not settings.DEBUG,
            samesite='Strict',
            path='/'
        )
    if refresh_token:
        response.set_cookie(
            key='refresh_token',
            value=refresh_token,
            max_age=int(REFRESH_TOKEN_LIFETIME.total_seconds()),
            httponly=True,
            secure=not settings.DEBUG,
            samesite='Strict',
            path='/'
        )


def _clear_auth_cookies(response):
    response.delete_cookie('access_token', path='/')
    response.delete_cookie('refresh_token', path='/')
