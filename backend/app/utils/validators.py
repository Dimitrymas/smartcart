import re

from app.config import load_settings
from app.extensions.errors.validation import (
    InvalidEmailError,
    PasswordTooShortError,
)

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


def validate_email(email: str) -> str:
    """Validate and normalize email."""
    email = email.lower().strip()
    if not EMAIL_REGEX.match(email):
        raise InvalidEmailError()
    return email


def validate_password(password: str) -> None:
    """Validate password by minimum length."""
    config = load_settings()
    if len(password) < config.auth.password_min_length:
        raise PasswordTooShortError(min_length=config.auth.password_min_length)
