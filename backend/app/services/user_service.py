"""User service for user profile operations."""
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.store import InvalidCoordinatesError
from app.models.user import User
from app.repositories.user_repository import UserRepository


class UserService:
    @staticmethod
    async def update_location(
        session: AsyncSession,
        user_id: str,
        lat: float,
        lon: float,
        address: Optional[str] = None,
    ) -> User:
        """
        Update user's location coordinates and address.

        Args:
            session: Database session
            user_id: User ID
            lat: Latitude (-90 to 90)
            lon: Longitude (-180 to 180)
            address: Street address (optional)

        Returns:
            Updated User

        Raises:
            InvalidCoordinatesError: If coordinates are out of range
        """
        # Validate coordinates
        if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
            raise InvalidCoordinatesError()

        user = await UserRepository.update_location(session, user_id, lat, lon, address)
        return user
