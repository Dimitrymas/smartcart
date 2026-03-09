from app.extensions.errors.base import BaseDomainError


class InvalidInputDataError(BaseDomainError):
    """Invalid input data."""
    CODE = "invalid_input_data"


class InvalidEmailError(BaseDomainError):
    """Invalid email format."""
    CODE = "invalid_email"


class PasswordTooShortError(BaseDomainError):
    """Password is too short."""
    CODE = "password_too_short"
