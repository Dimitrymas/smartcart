from app.extensions.errors.base import BaseDomainError


class CategoryNotFoundError(BaseDomainError):
    """Category not found."""
    CODE = "category_not_found"
