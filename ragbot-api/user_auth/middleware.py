from django.http import JsonResponse
from django.utils import timezone
from rest_framework import status

from .models import AccessToken, User
from .utils import _hash_token


class CustomAuthHTTPMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if not request.path.startswith('/api/'):
            return self.get_response(request)

        access_token = request.COOKIES.get('access_token')
        print('Access', access_token)
        request.user = None

        if access_token:
            token_hash = _hash_token(access_token)
            now = timezone.now()

            try:
                token_obj = AccessToken.objects.select_related('user').get(
                    token_hash=token_hash,
                    expires_at__gt=now
                )

                try:
                    user = User.objects.get(email=token_obj.user, is_active=True)
                except User.DoesNotExist:
                    return JsonResponse(
                        {'error': 'Invalid User'},
                        status=status.HTTP_401_UNAUTHORIZED
                    )
                request.user = token_obj.user
            except AccessToken.DoesNotExist:
                pass
        response = self.get_response(request)
        return response
