from app.extensions.errors.base import BaseDomainError


class UnauthorizedError(BaseDomainError):
    """Unauthorized access error."""
    CODE = "unauthorized"


class InvalidCredentialsError(BaseDomainError):
    """Invalid email or password."""
    CODE = "invalid_credentials"


class EmailAlreadyExistsError(BaseDomainError):
    """User with this email already exists."""
    CODE = "email_already_exists"


class InvalidRefreshTokenError(BaseDomainError):
    """Invalid or expired refresh token."""
    CODE = "invalid_refresh_token"


class GoogleAuthError(BaseDomainError):
    """Google authentication error."""
    CODE = "google_auth_error"


class InvalidOAuthStateError(BaseDomainError):
    """Invalid or expired OAuth state."""
    CODE = "invalid_oauth_state"
