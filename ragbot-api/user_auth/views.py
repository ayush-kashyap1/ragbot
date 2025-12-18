from django.db import transaction
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User, AccessToken, RefreshToken
from .serializers import UserRegisterSerializer, UserLoginSerializer
from .utils import _generate_token, _hash_token, _set_auth_cookies, _clear_auth_cookies, ACCESS_TOKEN_LIFETIME, \
    REFRESH_TOKEN_LIFETIME


@method_decorator(ensure_csrf_cookie, name='dispatch')
class RegisterView(APIView):
    permission_classes = [AllowAny]
    serializer_class = UserRegisterSerializer

    def post(self, request):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            try:
                serializer.save()
                return Response(
                    {'message': 'User registered successfully'},
                    status=status.HTTP_201_CREATED
                )
            except Exception:
                return Response(
                    {'error': 'Registration failed'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@method_decorator(ensure_csrf_cookie, name='dispatch')
class LoginView(APIView):
    permission_classes = [AllowAny]
    serializer_class = UserLoginSerializer

    def post(self, request):
        serializer = self.serializer_class(data=request.data)
        if not serializer.is_valid():
            return Response(
                {'error': 'Email and password required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data['email'].lower()
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(email=email, is_active=True)
        except User.DoesNotExist:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.check_password(password):
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        access_token = _generate_token()
        refresh_token = _generate_token()
        now = timezone.now()

        with transaction.atomic():
            RefreshToken.objects.filter(user=user).delete()
            AccessToken.objects.filter(user=user).delete()

            access_obj = AccessToken.objects.create(
                user=user,
                token_hash=_hash_token(access_token),
                expires_at=now + ACCESS_TOKEN_LIFETIME
            )
            RefreshToken.objects.create(
                user=user,
                token_hash=_hash_token(refresh_token),
                expires_at=now + REFRESH_TOKEN_LIFETIME,
                revoked=False
            )

        response = Response({
            'message': 'Login successful',
            'user': {
                'email': user.email,
                'first_name': user.first_name,
                'middle_name': user.middle_name,
                'last_name': user.last_name
            }
        })

        print(refresh_token)

        _set_auth_cookies(response, access_token, refresh_token)
        return response


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get('refresh_token')
        if not refresh_token:
            return Response(
                {'error': 'Refresh token missing'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        now = timezone.now()

        token_hash = _hash_token(refresh_token)
        try:
            refresh_obj = RefreshToken.objects.select_related('user').get(
                token_hash=token_hash,
                revoked=False,
                expires_at__gt=now
            )
        except RefreshToken.DoesNotExist:
            return Response(
                {'error': 'Invalid or expired refresh token'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            user = User.objects.get(email=refresh_obj.user, is_active=True)
        except User.DoesNotExist:
            return Response(
                {'error': 'Invalid User'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        new_access = _generate_token()

        with transaction.atomic():
            new_access_obj = AccessToken.objects.create(
                user=refresh_obj.user,
                token_hash=_hash_token(new_access),
                expires_at=now + ACCESS_TOKEN_LIFETIME
            )

        response = Response({
            'message': 'Login Refresh Successful',
            'user': {
                'email': user.email,
                'first_name': user.first_name,
                'middle_name': user.middle_name,
                'last_name': user.last_name
            }
        })
        _set_auth_cookies(response, new_access, refresh_token)
        return response


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        access_token = request.COOKIES.get('access_token')
        refresh_token = request.COOKIES.get('refresh_token')
        now = timezone.now()

        if access_token:
            AccessToken.objects.filter(
                token_hash=_hash_token(access_token),
                expires_at__gt=now
            ).delete()

        if refresh_token:
            RefreshToken.objects.filter(
                token_hash=_hash_token(refresh_token),
                revoked=False
            ).update(revoked=True)

        response = Response({'message': 'Logged out'})
        _clear_auth_cookies(response)
        return response
