"""GraphQL inputs for AI chat."""
from typing import Optional

import strawberry


@strawberry.input
class AiChatInput:
    """Input for AI chat mutation."""

    message: str
    thread_id: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
