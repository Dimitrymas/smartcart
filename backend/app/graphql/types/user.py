from __future__ import annotations

import strawberry
from datetime import datetime
from typing import TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from app.models.user import User


@strawberry.type(description="User")
class UserType:
    id: str = strawberry.field(description="User UUID")
    email: str = strawberry.field(description="User email")
    location_lat: Optional[float] = strawberry.field(description="User latitude")
    location_lon: Optional[float] = strawberry.field(description="User longitude")
    location_address: Optional[str] = strawberry.field(description="User street address")
    created_at: datetime = strawberry.field(description="Registration date")

    @classmethod
    def from_model(cls, user: User) -> UserType:
        return cls(
            id=user.id,
            email=user.email,
            location_lat=user.location_lat,
            location_lon=user.location_lon,
            location_address=user.location_address,
            created_at=user.created_at,
        )
