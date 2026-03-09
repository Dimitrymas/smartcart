"""User mutations."""
import strawberry
from typing import Optional
from strawberry.types import Info

from app.graphql.context.context import GQLContext, get_gql_context
from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.graphql.types.user import UserType
from app.services.user_service import UserService
from app.utils.database import Database


@strawberry.type
class UserMutations:
    @strawberry.mutation(
        description="Update user's location",
        permission_classes=[IsAuthenticated],
    )
    async def update_my_location(
        self,
        info: Info[GQLContext, None],
        lat: float,
        lon: float,
        address: Optional[str] = None,
    ) -> UserType:
        """
        Update current user's location coordinates and address.

        Args:
            lat: Latitude (-90 to 90)
            lon: Longitude (-180 to 180)
            address: Street address (optional)

        Returns:
            Updated user

        Raises:
            InvalidCoordinatesError: If coordinates are out of valid range
        """
        ctx = get_gql_context(info)
        async with Database.get_session() as session:
            user = await UserService.update_location(
                session,
                user_id=ctx.auth_context.user_id,
                lat=lat,
                lon=lon,
                address=address,
            )
            return UserType.from_model(user)
