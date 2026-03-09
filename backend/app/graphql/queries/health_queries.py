import strawberry
from datetime import datetime, UTC

from app.graphql.types.health import HealthResult


@strawberry.type
class HealthQueries:
    @strawberry.field(description="Check service availability")
    def ping(self) -> HealthResult:
        return HealthResult(
            status="ok",
            timestamp=datetime.now(UTC),
        )
