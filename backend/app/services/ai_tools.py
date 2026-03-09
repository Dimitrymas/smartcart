"""AI tools for Gemini function calling.

These tools are called by the AI during conversations.
They use actual services to interact with the database.

Tool functions expose only AI-facing parameters in their signature.
Internal context (session, user_id, thread_id) is passed via **context.
"""
from decimal import Decimal
from typing import Any, Optional

from google import genai
from google.genai.types import FunctionDeclaration
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import load_settings
from app.repositories.category_repository import CategoryRepository
from app.repositories.shopping_list_repository import ShoppingListRepository
from app.repositories.store_repository import StoreLocationRepository
from app.services.category_service import CategoryService
from app.services.pricing_service import PricingService
from app.services.product_service import ProductService
from app.services.shopping_list_service import ShoppingListService
from app.graphql.types.product_types import form_product_image_url
from app.utils.geo import extract_coords
from app.utils.observability import get_logger

log = get_logger()

# Gemini client for generating tool declarations
_settings = load_settings()
_genai_client = genai.Client(api_key=_settings.gemini.api_key)


# ============================================================
# Helper functions to convert ORM models to dicts for Gemini
# ============================================================
def _product_to_dict(product) -> dict[str, Any]:
    """Convert Product ORM model to dict for Gemini API."""
    category_name = None
    if product.category:
        category_name = product.category.name
    return {
        "id": product.id,
        "name": product.canonical_name,
        "brand": product.brand,
        "category": category_name,
        "image_url": form_product_image_url(product),
    }


def _category_to_dict(category) -> dict[str, Any]:
    """Convert Category ORM model to dict for Gemini API."""
    return {
        "code": category.code,
        "name": category.name,
        "depth": category.depth,
        "has_children": len(category.children) > 0 if hasattr(category, 'children') and category.children else False,
    }


def _cart_item_to_dict(item) -> dict[str, Any]:
    """Convert ShoppingListItem ORM model to dict for Gemini API."""
    return {
        "id": item.id,
        "product_id": item.product_id,
        "product_name": item.product.canonical_name if item.product else None,
        "raw_text": item.raw_text,
        "quantity": float(item.quantity) if item.quantity is not None else None,
        "unit": item.unit,
        "checked": item.checked,
    }


# ============================================================
# Tool implementations
# Parameters visible to AI are in signature, context via **context
# ============================================================
async def search_products(query: str, limit: int = 5, **context) -> dict[str, Any]:
    """Search for products in the catalog by name or query.

    Args:
        query: Search query for products (e.g., 'mleko', 'hleb', 'piletina').
        limit: Maximum number of products to return.

    Returns:
        Dict with 'products' list containing matching products with IDs.
    """
    session: AsyncSession = context["session"]
    log.info("ai_tools.search_products", query=query, limit=limit)
    products = await ProductService.search(session, query, limit)
    if not products:
        return {"products": [], "message": f"No products found for '{query}'"}
    return {"products": [_product_to_dict(p) for p in products]}


async def get_categories(**context) -> dict[str, Any]:
    """Get root categories (top-level product categories).

    Use get_subcategories to drill down into a specific category.

    Returns:
        Dict with 'categories' list and navigation hint.
    """
    session: AsyncSession = context["session"]
    log.info("ai_tools.get_categories")
    categories = await CategoryService.get_tree(session)
    return {
        "categories": [_category_to_dict(c) for c in categories],
        "hint": "Use get_subcategories(category_code) to see subcategories",
    }


async def get_subcategories(category_code: int, **context) -> dict[str, Any]:
    """Get subcategories of a specific category by its code.

    Args:
        category_code: Parent category code to get subcategories for.

    Returns:
        Dict with parent category info and list of child categories.
    """
    session: AsyncSession = context["session"]
    log.info("ai_tools.get_subcategories", category_code=category_code)

    category = await CategoryRepository.get_by_code(session, category_code)
    if not category:
        return {"error": f"Category with code {category_code} not found"}

    children = await CategoryService.get_children(session, category.id)
    if not children:
        return {
            "category": _category_to_dict(category),
            "subcategories": [],
            "message": "This category has no subcategories. Use get_products_by_category to see products.",
        }

    return {
        "category": _category_to_dict(category),
        "subcategories": [_category_to_dict(c) for c in children],
    }


async def get_products_by_category(category_code: int, limit: int = 10, **context) -> dict[str, Any]:
    """Get products from a specific category by category code.

    Works with any category level (root, sub, or sub-sub).

    Args:
        category_code: The category code number.
        limit: Maximum number of products to return.

    Returns:
        Dict with category info, products list, and count.
    """
    session: AsyncSession = context["session"]
    log.info("ai_tools.get_products_by_category", category_code=category_code)

    category = await CategoryRepository.get_by_code(session, category_code)
    if not category:
        return {"error": f"Category with code {category_code} not found"}

    products = await ProductService.get_by_category_id(session, category.id, limit)
    return {
        "category": _category_to_dict(category),
        "products": [_product_to_dict(p) for p in products],
        "count": len(products),
    }


async def get_cart(**context) -> dict[str, Any]:
    """Get the current user's shopping cart with all items.

    Returns:
        Dict with list_id, title, items array, and items_count.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    thread_id: Optional[str] = context.get("thread_id")
    log.info("ai_tools.get_cart", user_id=user_id)
    cart = await ShoppingListService.get_cart(session, user_id, thread_id)
    if not cart:
        return {"list_id": None, "items": [], "items_count": 0}
    return {
        "list_id": cart.id,
        "title": cart.title,
        "items": [_cart_item_to_dict(item) for item in cart.items],
        "items_count": len(cart.items),
    }


async def add_to_cart(product_id: str, quantity: float = 1, unit: Optional[str] = None, **context) -> dict[str, Any]:
    """Add a product to the user's shopping cart.

    Args:
        product_id: The product ID to add (from search results).
        quantity: Quantity to add.
        unit: Unit of measurement (e.g., 'kg', 'kom', 'l').

    Returns:
        Dict with ok status, item_id, list_id, and product_name.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    thread_id: Optional[str] = context.get("thread_id")
    log.info("ai_tools.add_to_cart", user_id=user_id, product_id=product_id)

    item = await ShoppingListService.add_product_to_cart(
        session, user_id, product_id=product_id,
        quantity=Decimal(str(quantity)) if quantity is not None else None,
        unit=unit, thread_id=thread_id
    )
    return {
        "ok": True,
        "item_id": item.id,
        "list_id": item.list_id,
        "product_name": item.raw_text,
    }


async def update_cart_item(item_id: str, quantity: Optional[float] = None, unit: Optional[str] = None, **context) -> dict[str, Any]:
    """Update quantity or unit of an item in the cart.

    Args:
        item_id: The cart item ID to update.
        quantity: New quantity (optional).
        unit: New unit (optional).

    Returns:
        Dict with ok status and updated item details.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    log.info("ai_tools.update_cart_item", user_id=user_id, item_id=item_id)

    qty_decimal = Decimal(str(quantity)) if quantity is not None else None

    item = await ShoppingListService.update_item(
        session, user_id, item_id, quantity=qty_decimal, unit=unit
    )

    return {
        "ok": True,
        "item": _cart_item_to_dict(item)
    }


async def remove_from_cart(item_id: str, **context) -> dict[str, Any]:
    """Remove an item from the user's shopping cart.

    Args:
        item_id: The cart item ID to remove.

    Returns:
        Dict with ok status and removed item_id.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    log.info("ai_tools.remove_from_cart", user_id=user_id, item_id=item_id)
    result = await ShoppingListService.remove_item(session, user_id, item_id)
    return {"ok": result, "item_id": item_id}


async def clear_cart(**context) -> dict[str, Any]:
    """Clear all items from the user's shopping cart.

    Returns:
        Dict with ok status and count of cleared items.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    thread_id: Optional[str] = context.get("thread_id")
    log.info("ai_tools.clear_cart", user_id=user_id)
    count = await ShoppingListService.clear_cart(session, user_id, thread_id)
    return {"ok": True, "cleared_count": count}


async def calculate_cart_prices(**context) -> dict[str, Any]:
    """Calculate prices for all items in the cart across different stores.

    Returns two strategies: 'cheapest' (best price per item, may use multiple
    stores) and 'one_store' (best single store for entire cart).
    Use this when user asks about prices, where to buy, or wants to compare options.

    Returns:
        Dict with items_count, cheapest_strategy, single_store_options,
        recommended_single_store, and hint.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    thread_id: Optional[str] = context.get("thread_id")
    log.info("ai_tools.calculate_cart_prices", user_id=user_id)

    cart = await ShoppingListService.get_cart(session, user_id, thread_id)
    if not cart:
        return {"error": "Cart is empty. Add items first."}

    if not cart.items:
        return {"error": "Cart has no items. Add products first."}

    strategies = await PricingService.get_cart_strategies(session, cart.id)

    result = {
        "items_count": len(cart.items),
        "cheapest_strategy": {
            "total": float(strategies.cheapest.total_price),
            "stores_needed": strategies.cheapest.chains_involved,
            "savings": float(strategies.cheapest.savings_vs_max),
            "items": strategies.cheapest.items,
        },
        "single_store_options": {},
    }

    for chain_name, strategy in strategies.one_store.items():
        is_complete = strategy.total_price >= 0
        result["single_store_options"][chain_name] = {
            "total": float(strategy.total_price) if is_complete else None,
            "all_items_available": is_complete,
            "items": strategy.items,
        }

    if strategies.recommended_one_store:
        rec = strategies.recommended_one_store
        result["recommended_single_store"] = {
            "store": rec.chains_involved[0],
            "total": float(rec.total_price),
            "savings_vs_max": float(rec.savings_vs_max),
        }

        diff = rec.total_price - strategies.cheapest.total_price
        result["single_store_premium"] = float(diff)
        result["hint"] = (
            f"Cheapest option uses {len(strategies.cheapest.chains_involved)} store(s) "
            f"and saves {float(strategies.cheapest.savings_vs_max):.0f} RSD. "
            f"Single store ({rec.chains_involved[0]}) costs {float(diff):.0f} RSD more but is more convenient."
        )
    else:
        result["hint"] = "No single store has all items. You'll need to visit multiple stores."

    return result


async def find_nearest_stores(latitude: Optional[float] = None, longitude: Optional[float] = None, radius_m: int = 5000, **context) -> dict[str, Any]:
    """Find nearest physical stores for the user's cart items.

    Returns one store per chain (Lidl, Maxi, etc.) within the search radius.
    Use after calculate_cart_prices to show where to go shopping.

    Args:
        latitude: User's latitude coordinate (optional, uses user's saved location if not provided).
        longitude: User's longitude coordinate (optional, uses user's saved location if not provided).
        radius_m: Search radius in meters.

    Returns:
        Dict with stores list, count, radius_m, and hint.
    """
    session: AsyncSession = context["session"]
    user_id: str = context["user_id"]
    thread_id: Optional[str] = context.get("thread_id")

    # If coordinates not provided by AI, use user's saved location
    if latitude is None:
        latitude = context.get("user_lat")
    if longitude is None:
        longitude = context.get("user_lon")

    # Check if we have coordinates at all
    if latitude is None or longitude is None:
        return {"error": "Location not set. Please set your location first or provide coordinates."}

    log.info(
        "ai_tools.find_nearest_stores",
        user_id=user_id,
        lat=latitude,
        lon=longitude,
        radius_m=radius_m,
    )

    if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
        return {"error": "Invalid coordinates. Latitude must be -90 to 90, longitude -180 to 180."}

    cart = await ShoppingListService.get_cart(session, user_id, thread_id)
    if not cart or not cart.items:
        return {"error": "Cart is empty. Add items first to find stores."}

    chain_ids = await ShoppingListRepository.get_chain_ids_for_list(session, cart.id)
    if not chain_ids:
        return {
            "stores": [],
            "message": "No stores found that sell your cart items. Products may not be linked to stores yet.",
        }

    results = await StoreLocationRepository.get_nearest_per_chain(
        session, latitude, longitude, chain_ids, radius_m
    )

    if not results:
        return {
            "stores": [],
            "message": f"No stores found within {radius_m}m radius.",
        }

    stores = []
    for location, distance in results:
        coords = extract_coords(location.geom)
        lat, lon = coords if coords else (None, None)

        stores.append({
            "chain": location.chain.name if location.chain else "Unknown",
            "name": location.name,
            "address": location.address,
            "city": location.city,
            "latitude": lat,
            "longitude": lon,
            "distance_m": round(distance, 0),
        })

    return {
        "stores": stores,
        "count": len(stores),
        "radius_m": radius_m,
        "hint": f"Found {len(stores)} store(s) within {radius_m}m. Closest: {stores[0]['chain']} at {stores[0]['distance_m']:.0f}m.",
    }


# ============================================================
# Tool declarations via FunctionDeclaration.from_callable()
# ============================================================
TOOL_FUNCTIONS = [
    search_products,
    get_categories,
    get_subcategories,
    get_products_by_category,
    get_cart,
    add_to_cart,
    update_cart_item,
    remove_from_cart,
    clear_cart,
    calculate_cart_prices,
    find_nearest_stores,
]

TOOL_DECLARATIONS = [
    FunctionDeclaration.from_callable(client=_genai_client, callable=fn)
    for fn in TOOL_FUNCTIONS
]

TOOLS_MAP = {fn.__name__: fn for fn in TOOL_FUNCTIONS}


# ============================================================
# Tool executor
# ============================================================
async def execute_tool(
    name: str,
    args: dict[str, Any],
    session: AsyncSession,
    user_id: str,
    thread_id: Optional[str] = None,
    user_lat: Optional[float] = None,
    user_lon: Optional[float] = None,
) -> dict[str, Any]:
    """Execute a tool by name with given arguments."""
    if name not in TOOLS_MAP:
        log.warning("ai_tools.unknown_tool", name=name)
        return {"error": f"Unknown tool: {name}"}

    try:
        result = await TOOLS_MAP[name](
            **args,
            session=session,
            user_id=user_id,
            thread_id=thread_id,
            user_lat=user_lat,
            user_lon=user_lon,
        )
        log.info("ai_tools.executed", name=name, success=True)
        return {"result": result}
    except Exception as e:
        err_msg = str(e)
        if hasattr(e, 'CODE'):
            log.warning("ai_tools.domain_error", name=name, code=e.CODE)
            return {"error": e.CODE}

        log.error("ai_tools.execution_error", name=name, error=err_msg)
        return {"error": err_msg}
