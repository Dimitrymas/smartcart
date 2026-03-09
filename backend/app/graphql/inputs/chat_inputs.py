from typing import Optional

import strawberry


@strawberry.input(description="Create chat thread input")
class CreateThreadInput:
    title: Optional[str] = strawberry.field(
        default=None, description="Optional thread title"
    )


@strawberry.input(description="Send message input")
class SendMessageInput:
    thread_id: str = strawberry.field(description="Target thread ID")
    content: str = strawberry.field(description="Message content")


@strawberry.input(description="Send AI chat message input")
class SendAiMessageInput:
    content: str = strawberry.field(description="User message content")
    thread_id: Optional[str] = strawberry.field(
        default=None, description="Thread ID (creates new if not provided)"
    )
    lat: Optional[float] = strawberry.field(
        default=None, description="User latitude for location-based features"
    )
    lon: Optional[float] = strawberry.field(
        default=None, description="User longitude for location-based features"
    )