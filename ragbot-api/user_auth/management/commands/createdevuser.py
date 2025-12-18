from django.core.management.base import BaseCommand
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from user_auth.models import User

class Command(BaseCommand):
    help = 'Create a development user for testing (uses custom User model)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            type=str,
            required=True,
            help='Email address for the user'
        )
        parser.add_argument(
            '--password',
            type=str,
            required=True,
            help='Password for the user'
        )
        parser.add_argument(
            '--first-name',
            type=str,
            help='first name'
        )
        parser.add_argument(
            '--middle-name',
            type=str,
            default='',
            help='Optional first name'
        )
        parser.add_argument(
            '--last-name',
            type=str,
            help='last name'
        )

    def handle(self, *args, **options):
        email = options['email'].strip().lower()
        password = options['password']
        first_name = options['first_name']

        try:
            validate_email(email)
        except ValidationError:
            self.stderr.write(self.style.ERROR(f'Invalid email: {email}'))
            return

        if len(password) < 8:
            self.stderr.write(self.style.ERROR('Password must be at least 8 characters'))
            return

        if User.objects.filter(email=email).exists():
            self.stdout.write(self.style.WARNING(f'User with email {email} already exists'))
            return

        user = User(email=email, first_name=first_name)
        user.set_password(password)
        user.save()

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created dev user: {user.email} (ID: {user.id})'
            )
        )