"""Domain errors for store operations."""
from app.extensions.errors.base import BaseDomainError


class InvalidCoordinatesError(BaseDomainError):
    """Invalid latitude or longitude coordinates."""

    CODE = "invalid_coordinates"


class ShoppingPlanNotFoundError(BaseDomainError):
    """Shopping plan not found."""

    CODE = "shopping_plan_not_found"


class PlanHasNoCoordinatesError(BaseDomainError):
    """Shopping plan has no user coordinates."""

    CODE = "plan_has_no_coordinates"
