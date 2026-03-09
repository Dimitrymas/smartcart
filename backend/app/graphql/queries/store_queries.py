"""GraphQL queries for store operations."""
from typing import Optional

import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions import IsAuthenticated
from app.graphql.types.store_type import NearestStoreType, RouteLinkResult, StoreLocationType
from app.repositories.shopping_list_repository import ShoppingListRepository
from app.repositories.store_repository import StoreLocationRepository
from app.repositories.user_repository import UserRepository
from app.services.store_service import StoreService
from app.utils.database import Database


@strawberry.type
class StoreQueries:
    @strawberry.field(
        description="Get nearest stores for a chat's shopping list",
        permission_classes=[IsAuthenticated],
    )
    async def nearest_stores_by_chat(
        self,
        info: Info[GQLContext, None],
        chat_id: str,
        lat: Optional[float] = None,
        lon: Optional[float] = None,
        radius_m: int = 5000,
    ) -> list[NearestStoreType]:
        """Get nearest stores based on chat's shopping list products."""
        ctx = get_gql_context(info)
        user_id = ctx.auth_context.user_id

        async with Database.get_session() as session:
            # Find shopping list by thread_id (chat_id)
            shopping_list = await ShoppingListRepository.get_by_thread_id(session, chat_id)
            if not shopping_list:
                return []

            # Get user location if not provided
            if lat is None or lon is None:
                user = await UserRepository.get_by_id(session, user_id)
                if user and user.location_lat and user.location_lon:
                    lat = user.location_lat
                    lon = user.location_lon
                else:
                    return []  # No coordinates available

            # Get chain IDs from the shopping list
            chain_ids = await ShoppingListRepository.get_chain_ids_for_list(
                session, shopping_list.id
            )
            if not chain_ids:
                return []

            # Find nearest stores
            results = await StoreLocationRepository.get_nearest_per_chain(
                session, lat, lon, chain_ids, radius_m
            )

            return [
                NearestStoreType.from_location_with_distance(loc, dist)
                for loc, dist in results
            ]

    @strawberry.field(
        description="Get nearest store from each chain where plan's shopping list products are sold",
        permission_classes=[IsAuthenticated],
    )
    async def nearest_stores_from_plan(
        self,
        info: Info[GQLContext, None],
        plan_id: str,
        radius_m: int = 5000,
    ) -> list[NearestStoreType]:
        async with Database.get_session() as session:
            results = await StoreService.get_nearest_stores_for_plan(
                session, plan_id, radius_m
            )
            return [
                NearestStoreType.from_location_with_distance(loc, dist)
                for loc, dist in results
            ]

    @strawberry.field(
        description="Generate Google Maps route link",
        permission_classes=[IsAuthenticated],
    )
    async def route_link(
        self,
        info: Info[GQLContext, None],
        origin_lat: float,
        origin_lon: float,
        store_location_ids: list[str] | None = None,
        shopping_list_id: str | None = None,
        mode: str = "walking",
    ) -> RouteLinkResult:
        async with Database.get_session() as session:
            result = await StoreService.get_route_link(
                session,
                origin_lat,
                origin_lon,
                store_location_ids,
                shopping_list_id,
                mode,
            )
            return RouteLinkResult(
                url=result["url"],
                ordered_stores=[
                    StoreLocationType.from_model(s) for s in result["ordered_stores"]
                ],
            )
