from app.extensions.errors.base import BaseDomainError


class InternalServerError(BaseDomainError):
    """Internal server error."""
    CODE = "internal_server_error"
