import strawberry
from datetime import datetime


@strawberry.type(description="Health check result")
class HealthResult:
    status: str = strawberry.field(description="Service status")
    timestamp: datetime = strawberry.field(description="Response timestamp")
    message: str | None = strawberry.field(default=None, description="Additional message")
