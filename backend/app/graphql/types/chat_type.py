from __future__ import annotations

from datetime import datetime
from typing import Optional, TYPE_CHECKING

import strawberry

from app.graphql.types.product_types import ProductType, ProductShopItemType

if TYPE_CHECKING:
    from app.models.chat_thread import ChatThread, ChatMessage


@strawberry.type(description="Chat (simplified)")
class ChatType:
    id: str = strawberry.field(description="Chat UUID")
    name: Optional[str] = strawberry.field(description="Chat name (AI-generated)")

    @classmethod
    def from_model(cls, thread: ChatThread) -> ChatType:
        return cls(id=thread.id, name=thread.title)


@strawberry.type(description="Product suggestion group from AI")
class ChatResponseSuggestionType:
    name: str = strawberry.field(description="Suggestion group name (e.g., 'Vegetables', 'Cheese')")
    products: list[ProductType] = strawberry.field(description="Products in this suggestion")


@strawberry.type(description="AI chat response with suggestions")
class ChatResponseType:
    text: str = strawberry.field(description="AI response text")
    suggestions: list[ChatResponseSuggestionType] = strawberry.field(
        description="Product suggestions grouped by category"
    )


@strawberry.type(description="Chat message with optional suggestions")
class ChatMessageType:
    id: str = strawberry.field(description="Message UUID")
    role: str = strawberry.field(description="Message role (user/assistant/system)")
    text: str = strawberry.field(description="Message text")
    suggestions: Optional[list[ChatResponseSuggestionType]] = strawberry.field(
        default=None, description="Product suggestions (only for AI messages)"
    )

    @classmethod
    def from_model(
        cls,
        message: ChatMessage,
        suggestions: Optional[list[ChatResponseSuggestionType]] = None,
    ) -> ChatMessageType:
        # If suggestions not passed, try to load from meta
        if suggestions is None and message.meta:
            meta_suggestions = message.meta.get("suggestions")
            if meta_suggestions:
                suggestions = cls._deserialize_suggestions(meta_suggestions)

        return cls(
            id=message.id,
            role=message.role,
            text=message.content,
            suggestions=suggestions,
        )

    @staticmethod
    def _deserialize_suggestions(
        data: list[dict],
    ) -> list[ChatResponseSuggestionType]:
        """Convert suggestions from meta dict to GraphQL types."""
        result = []
        for group in data:
            products = []
            for p in group.get("products", []):
                prices = [
                    ProductShopItemType(
                        id=pr["sku_id"],
                        shop_id=pr["chain_id"],
                        shop_name=pr["chain_name"],
                        product_id=pr["product_id"],
                        price=pr["price"],
                    )
                    for pr in p.get("prices", [])
                ]
                products.append(
                    ProductType(
                        id=p["id"],
                        title=p["title"],
                        image=p.get("image_url"),
                        is_liked=p.get("is_liked", False),
                        is_cheapest=p.get("is_cheapest", False),
                        count=0,
                        unit=p.get("unit"),
                        price=p.get("min_price", 0.0),
                        prices=prices,
                    )
                )
            result.append(
                ChatResponseSuggestionType(name=group["name"], products=products)
            )
        return result


# Legacy types for backward compatibility
@strawberry.type(description="AI chat response (legacy)")
class AiChatResultType:
    response: str = strawberry.field(description="AI assistant response text")
    thread_id: str = strawberry.field(description="Chat thread ID")


@strawberry.type(description="Chat thread (legacy)")
class ChatThreadType:
    id: str = strawberry.field(description="Thread UUID")
    title: Optional[str] = strawberry.field(description="Thread title")
    created_at: datetime = strawberry.field(description="Creation timestamp")
    last_message_at: Optional[datetime] = strawberry.field(
        description="Last message timestamp"
    )

    @classmethod
    def from_model(cls, thread: ChatThread) -> ChatThreadType:
        return cls(
            id=thread.id,
            title=thread.title,
            created_at=thread.created_at,
            last_message_at=thread.last_message_at,
        )