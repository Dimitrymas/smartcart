from app.extensions.errors.base import BaseDomainError


class InvalidImageTypeError(BaseDomainError):
    """Image type is not allowed."""
    CODE = "invalid_image_type"


class ImageTooLargeError(BaseDomainError):
    """Image file size exceeds the maximum allowed."""
    CODE = "image_too_large"


class ImageTooSmallError(BaseDomainError):
    """Image dimensions are below minimum required (10x10)."""
    CODE = "image_too_small"
