from app.extensions.errors.base import BaseDomainError


class ShoppingListNotFoundError(BaseDomainError):
    """Shopping list not found."""
    CODE = "shopping_list_not_found"


class ShoppingListAccessDeniedError(BaseDomainError):
    """User doesn't have access to this shopping list."""
    CODE = "shopping_list_access_denied"


class ProductNotFoundError(BaseDomainError):
    """Product not found in catalog."""
    CODE = "product_not_found"


class PriceOfferNotFoundError(BaseDomainError):
    """Price offer not found."""
    CODE = "price_offer_not_found"


class ShoppingListItemNotFoundError(BaseDomainError):
    """Shopping list item not found."""
    CODE = "shopping_list_item_not_found"
