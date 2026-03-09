"""GraphQL queries for product operations."""
import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.product_types import ProductType, ProductShopItemType, form_product_image_url
from app.repositories.pricing_repository import StoreSkuRepository, PriceOfferRepository
from app.repositories.product_like_repository import ProductLikeRepository
from app.services.product_service import ProductService
from app.utils.database import Database


@strawberry.type
class ProductQueries:
    @strawberry.field(
        description="Get similar products from same subcategory with matching words",
        permission_classes=[IsAuthenticated],
    )
    async def similar_products(
        self,
        info: Info[GQLContext, None],
        product_id: str,
    ) -> list[ProductType]:
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            products = await ProductService.get_similar_products(
                session,
                product_id=product_id,
            )

            # Convert to ProductType with prices and like status
            result = []
            for product in products:
                is_liked = await ProductLikeRepository.is_liked(
                    session, ctx.auth_context.user_id, product.id
                )

                # Get prices
                skus = await StoreSkuRepository.get_by_product_ids(session, [product.id])
                sku_ids = [sku.id for sku in skus]
                offers = await PriceOfferRepository.get_latest_for_skus(session, sku_ids)

                prices = []
                min_price = float("inf")
                for offer in offers:
                    sku = offer.store_sku
                    effective_price = float(
                        offer.discount_price if offer.discount_price else offer.regular_price or 0
                    )
                    if effective_price > 0 and effective_price < min_price:
                        min_price = effective_price
                    shop_name = sku.chain.name if sku.chain else "Unknown"
                    prices.append(ProductShopItemType(
                        id=sku.id,
                        shop_id=sku.chain_id,
                        shop_name=shop_name,
                        product_id=product.id,
                        price=effective_price,
                    ))

                if min_price == float("inf"):
                    min_price = 0.0

                result.append(ProductType(
                    id=product.id,
                    title=product.canonical_name,
                    image=form_product_image_url(product),
                    is_liked=is_liked,
                    prices=prices,
                    is_cheapest=False,
                    count=0,
                    unit=None,
                    price=min_price,
                ))

            return result
