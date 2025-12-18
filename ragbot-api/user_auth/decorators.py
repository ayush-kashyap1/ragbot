from functools import wraps

from django.conf import settings
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone

from .models import AccessToken, RefreshToken
from .utils import _hash_token, _generate_token, _set_auth_cookies


def _authenticate_request(request):
    access_token = request.COOKIES.get('access_token')
    refresh_token = request.COOKIES.get('refresh_token')
    now = timezone.now()
    user = None
    tokens_refreshed = False
    new_access = None
    new_refresh = None

    if access_token:
        try:
            token_obj = AccessToken.objects.select_related('user').get(
                token_hash=_hash_token(access_token),
                expires_at__gt=now
            )
            user = token_obj.user
        except AccessToken.DoesNotExist:
            pass

    if not user and refresh_token:
        try:
            refresh_obj = RefreshToken.objects.select_related('user').get(
                token_hash=_hash_token(refresh_token),
                revoked=False,
                expires_at__gt=now
            )
            user = refresh_obj.user
            tokens_refreshed = True
        except RefreshToken.DoesNotExist:
            pass

    if tokens_refreshed:
        new_access = _generate_token()
        new_refresh = _generate_token()
        access_expires = now + settings.ACCESS_TOKEN_LIFETIME
        refresh_expires = now + settings.REFRESH_TOKEN_LIFETIME

        with transaction.atomic():
            refresh_obj.revoked = True
            refresh_obj.save(update_fields=['revoked'])

            access_obj = AccessToken.objects.create(
                user=user,
                token_hash=_hash_token(new_access),
                expires_at=access_expires
            )

    return user, tokens_refreshed, new_access, refresh_token


def method_auth_required(view_func):

    @wraps(view_func)
    def wrapper(self, request, *args, **kwargs):
        user, tokens_refreshed, new_access, new_refresh = _authenticate_request(request)

        if not user:
            return JsonResponse({"error": "Authentication required"}, status=401)

        request.custom_user = user
        request.user = user

        response = view_func(self, request, *args, **kwargs)

        if tokens_refreshed:
            _set_auth_cookies(response, new_access, new_refresh)

        return response

    return wrapper


def auth_required(view_class):
    http_methods = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']

    for method in http_methods:
        if hasattr(view_class, method):
            original_method = getattr(view_class, method)
            if callable(original_method):
                setattr(view_class, method, method_auth_required(original_method))

    return view_class
