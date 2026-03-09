"""AI Service for Gemini chat with function calling."""
from dataclasses import asdict, dataclass, field
from typing import Optional

from google import genai
from google.genai import types
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import load_settings
from app.repositories.chat_repository import ChatRepository
from app.repositories.product_like_repository import ProductLikeRepository
from app.repositories.pricing_repository import StoreSkuRepository, PriceOfferRepository
from app.repositories.user_repository import UserRepository
from app.services.ai_tools import TOOL_DECLARATIONS, execute_tool
from app.utils.observability import get_logger

log = get_logger()

# System prompt for the AI assistant
SYSTEM_PROMPT = """You are a shopping assistant for Serbian supermarkets.

CORE BEHAVIOR:
- Search and SHOW products - user adds to cart themselves via UI
- NEVER use add_to_cart - only search_products and get_cart
- Respond in SAME LANGUAGE as user (Serbian/English)
- Be concise - show 2-3 best options, not everything

WHEN USER ASKS FOR PRODUCTS:
- Search and show results with prices
- Example: "treba mi mleko" → search_products("mleko") → "Pronašao sam: [list products]"

WHEN USER ASKS FOR A DISH (lasagna, ragu, soup):
- Don't search for ready dish
- Search for key INGREDIENTS and show them
- Example: "hoću ragu" → search "mleveno meso", "paradajz" → "Za ragu ti treba: [ingredients with prices]"

EFFICIENCY:
- Maximum 2-3 tool calls, then respond
- Don't browse categories unless explicitly asked

WHEN NOTHING FOUND:
- Say "Nisam pronašao [product] u katalogu"
- Suggest alternatives if possible
"""


@dataclass
class ProductPriceInfo:
    """Price information for a product in a specific store."""

    sku_id: str
    chain_id: str
    chain_name: str
    product_id: str
    price: float


@dataclass
class ProductSuggestion:
    """Product suggestion with prices and metadata."""

    id: str
    title: str
    image_url: Optional[str]
    is_liked: bool
    is_cheapest: bool
    min_price: float
    unit: Optional[str]
    prices: list[ProductPriceInfo] = field(default_factory=list)


@dataclass
class SuggestionGroup:
    """Group of product suggestions by category."""

    name: str
    products: list[ProductSuggestion]


@dataclass
class ChatResponse:
    """Response from chat with optional suggestions."""

    text: str
    suggestions: list[SuggestionGroup] = field(default_factory=list)


class AIService:
    """Service for AI chat with Gemini and function calling."""

    # =========================================================================
    # Configuration helpers
    # =========================================================================

    @staticmethod
    def _get_client() -> genai.Client:
        """Get configured Gemini client."""
        settings = load_settings()
        return genai.Client(api_key=settings.gemini.api_key)

    @staticmethod
    def _get_model_name() -> str:
        """Get main model name from settings."""
        settings = load_settings()
        return settings.gemini.model

    @staticmethod
    def _get_flash_model_name() -> str:
        """Get fast flash model name for simple tasks."""
        settings = load_settings()
        return settings.gemini.flash_model

    # =========================================================================
    # Conversation building helpers
    # =========================================================================

    @staticmethod
    def _build_system_contents(system_prompt: str) -> list[types.Content]:
        """Build initial system instruction contents."""
        return [
            types.Content(
                role="user",
                parts=[types.Part(text=f"[SYSTEM]: {system_prompt}")],
            ),
            types.Content(
                role="model",
                parts=[types.Part(text="Understood. I'll help users find products and prices using the available tools.")],
            ),
        ]

    @staticmethod
    def _build_history_contents(messages: list) -> list[types.Content]:
        """Build conversation history from messages."""
        contents = []
        for msg in messages:
            role = "user" if msg.role == "user" else "model"
            contents.append(
                types.Content(
                    role=role,
                    parts=[types.Part(text=msg.content)],
                )
            )
        return contents

    # =========================================================================
    # Tool execution loop
    # =========================================================================

    @staticmethod
    async def _run_tool_loop(
        client: genai.Client,
        model_name: str,
        contents: list[types.Content],
        config: types.GenerateContentConfig,
        session: AsyncSession,
        user_id: str,
        thread_id: str,
        user_lat: Optional[float] = None,
        user_lon: Optional[float] = None,
        on_tool_result: Optional[callable] = None,
    ) -> str:
        """
        Run the AI tool loop until we get a text response.

        Args:
            client: Gemini client
            model_name: Model to use
            contents: Conversation contents (will be modified)
            config: Generation config
            session: Database session
            user_id: User ID
            thread_id: Thread ID
            on_tool_result: Optional callback(tool_name, args, result) for each tool call

        Returns:
            Final text response from AI
        """
        max_iterations = 15
        iteration = 0

        while iteration < max_iterations:
            iteration += 1

            response = await client.aio.models.generate_content(
                model=model_name,
                contents=contents,
                config=config,
            )

            if not response.candidates or not response.candidates[0].content.parts:
                log.warning("ai_service.empty_response", iteration=iteration)
                break

            parts = response.candidates[0].content.parts

            # Process all function calls in this response
            function_calls = [p for p in parts if p.function_call]
            text_parts = [p for p in parts if p.text]

            if function_calls:
                # Execute all function calls
                function_responses = []

                for part in function_calls:
                    func_call = part.function_call
                    args = dict(func_call.args) if func_call.args else {}

                    log.info("ai_service.function_call", name=func_call.name, args=args, iteration=iteration)

                    # Execute the tool
                    tool_result = await execute_tool(
                        name=func_call.name,
                        args=args,
                        session=session,
                        user_id=user_id,
                        thread_id=thread_id,
                        user_lat=user_lat,
                        user_lon=user_lon,
                    )

                    # Callback for tool result processing
                    if on_tool_result:
                        on_tool_result(func_call.name, args, tool_result)

                    function_responses.append(
                        types.Part(
                            function_response=types.FunctionResponse(
                                name=func_call.name,
                                response=tool_result,
                            )
                        )
                    )

                # Add model response and all function responses to conversation
                contents.append(response.candidates[0].content)
                contents.append(
                    types.Content(
                        role="user",
                        parts=function_responses,
                    )
                )

                # If we also have text along with function calls, we might still need to continue
                # but if this is the last iteration, return the text
                if text_parts and iteration >= max_iterations - 1:
                    return text_parts[0].text

                continue

            # No function calls - return text response
            if text_parts:
                return text_parts[0].text

        log.warning("ai_service.max_iterations_reached", iterations=iteration)
        return "Izvinite, došlo je do greške. Pokušajte ponovo."

    # =========================================================================
    # Main chat methods
    # =========================================================================

    @staticmethod
    async def chat(
        session: AsyncSession,
        user_id: str,
        thread_id: Optional[str],
        message: str,
    ) -> tuple[str, str]:
        """
        Process a chat message with AI.

        Args:
            session: Database session
            user_id: Current user ID
            thread_id: Chat thread ID (None to create new)
            message: User message

        Returns:
            Tuple of (assistant_response, thread_id)
        """
        # Get or create thread
        thread = await ChatRepository.get_or_create_thread(session, user_id, thread_id)
        log.info("ai_service.chat", thread_id=thread.id, user_id=user_id)

        # Load user location
        user = await UserRepository.get_by_id(session, user_id)
        user_lat = user.location_lat if user else None
        user_lon = user.location_lon if user else None

        # Save user message
        await ChatRepository.create_message(session, thread.id, "user", message)

        # Load message history
        history_messages = await ChatRepository.get_thread_messages(
            session, thread.id, limit=20
        )

        # Build conversation
        contents = AIService._build_system_contents(SYSTEM_PROMPT)
        contents.extend(AIService._build_history_contents(history_messages))

        # Configure tools
        tools = types.Tool(function_declarations=TOOL_DECLARATIONS)
        config = types.GenerateContentConfig(tools=[tools], temperature=0.7)

        # Run tool loop
        client = AIService._get_client()
        model_name = AIService._get_model_name()

        assistant_response = await AIService._run_tool_loop(
            client=client,
            model_name=model_name,
            contents=contents,
            config=config,
            session=session,
            user_id=user_id,
            thread_id=thread.id,
            user_lat=user_lat,
            user_lon=user_lon,
        )

        # Save assistant message
        await ChatRepository.create_message(
            session, thread.id, "assistant", assistant_response
        )
        await ChatRepository.update_thread_timestamp(session, thread.id)

        return assistant_response, thread.id

    @staticmethod
    async def generate_chat_name(first_message: str) -> str:
        """
        Generate a short chat name from the first message using Gemini Flash.

        Args:
            first_message: The first user message

        Returns:
            Generated chat name (2-4 words)
        """
        client = AIService._get_client()
        flash_model = AIService._get_flash_model_name()

        prompt = f"""Generate a short name (2-4 words) for a shopping list.

Rules:
- CRITICAL: Output in the EXACT same language as the input message
- Describe what the user wants to buy or cook
- Examples: "Sunday Lunch", "Dinner Salad", "Weekly Groceries", "Nedeljni ručak"
- Do NOT add generic words like "Chat", "Shopping", "List"
- Return ONLY the name

Message: {first_message}

Name:"""

        try:
            response = await client.aio.models.generate_content(
                model=flash_model,
                contents=[types.Content(role="user", parts=[types.Part(text=prompt)])],
                config=types.GenerateContentConfig(temperature=0.3, max_output_tokens=20),
            )

            if response.candidates and response.candidates[0].content.parts:
                name = response.candidates[0].content.parts[0].text.strip()
                name = name.strip('"\'').strip()
                if len(name) > 50:
                    name = name[:50]
                log.info("ai_service.chat_name_generated", name=name)
                return name

        except Exception as e:
            log.warning("ai_service.chat_name_generation_failed", error=str(e))

        # Fallback: use first few words of message
        words = first_message.split()[:3]
        return " ".join(words)

    @staticmethod
    async def chat_with_suggestions(
        session: AsyncSession,
        user_id: str,
        thread_id: str,
        message: str,
        save_user_message: bool = True,
    ) -> tuple[ChatResponse, str]:
        """
        Process chat message and return response with product suggestions.

        Args:
            session: Database session
            user_id: User ID
            thread_id: Chat thread ID
            message: User message
            save_user_message: Whether to save user message (False if already saved)

        Returns:
            Tuple of (ChatResponse, assistant_message_id)
        """
        log.info(
            "ai_service.chat_with_suggestions",
            thread_id=thread_id,
            user_id=user_id,
        )

        # Load user location
        user = await UserRepository.get_by_id(session, user_id)
        user_lat = user.location_lat if user else None
        user_lon = user.location_lon if user else None

        # Save user message (skip if already saved by caller)
        if save_user_message:
            await ChatRepository.create_message(session, thread_id, "user", message)

        # Load message history
        history_messages = await ChatRepository.get_thread_messages(
            session, thread_id, limit=20
        )

        # Build conversation
        contents = AIService._build_system_contents(SYSTEM_PROMPT)
        contents.extend(AIService._build_history_contents(history_messages))

        # Configure tools
        tools = types.Tool(function_declarations=TOOL_DECLARATIONS)
        config = types.GenerateContentConfig(tools=[tools], temperature=0.7)

        # Collect suggestions from tool calls
        suggestions_data: dict[str, list[dict]] = {}

        def collect_suggestions(tool_name: str, args: dict, result: dict):
            """Callback to collect product search results."""
            if tool_name == "search_products" and isinstance(result, dict):
                # execute_tool wraps result in {"result": ...}
                inner = result.get("result", {})
                products = inner.get("products", []) if isinstance(inner, dict) else []
                if products:
                    category = args.get("query", "Products").capitalize()
                    if category not in suggestions_data:
                        suggestions_data[category] = []
                    suggestions_data[category].extend(products[:5])

        # Run tool loop with suggestion collection
        client = AIService._get_client()
        model_name = AIService._get_model_name()

        assistant_response = await AIService._run_tool_loop(
            client=client,
            model_name=model_name,
            contents=contents,
            config=config,
            session=session,
            user_id=user_id,
            thread_id=thread_id,
            user_lat=user_lat,
            user_lon=user_lon,
            on_tool_result=collect_suggestions,
        )

        # Build suggestion groups with prices and likes
        suggestion_groups = await AIService._build_suggestion_groups(
            session, user_id, suggestions_data
        )

        # Serialize suggestions for storage in meta
        suggestions_meta = AIService._serialize_suggestions(suggestion_groups)

        # Save assistant message with suggestions in meta
        assistant_msg = await ChatRepository.create_message(
            session, thread_id, "assistant", assistant_response,
            meta={"suggestions": suggestions_meta} if suggestions_meta else None
        )
        await ChatRepository.update_thread_timestamp(session, thread_id)

        log.info(
            "ai_service.chat_with_suggestions_complete",
            thread_id=thread_id,
            message_id=assistant_msg.id,
            suggestions_count=len(suggestion_groups),
        )

        return ChatResponse(text=assistant_response, suggestions=suggestion_groups), assistant_msg.id

    # =========================================================================
    # Suggestion building helpers
    # =========================================================================

    @staticmethod
    async def _build_suggestion_groups(
        session: AsyncSession,
        user_id: str,
        suggestions_data: dict[str, list[dict]],
    ) -> list[SuggestionGroup]:
        """
        Build suggestion groups with prices and like status.

        Args:
            session: Database session
            user_id: User ID for like status
            suggestions_data: Dict of category -> list of product dicts

        Returns:
            List of SuggestionGroup with full product data
        """
        if not suggestions_data:
            return []

        # Collect all product IDs
        all_product_ids = []
        for products in suggestions_data.values():
            all_product_ids.extend(p.get("id") for p in products if p.get("id"))

        if not all_product_ids:
            return []

        # Get likes and prices in bulk
        liked_ids = await ProductLikeRepository.get_liked_ids_from_list(
            session, user_id, all_product_ids
        )

        skus = await StoreSkuRepository.get_by_product_ids(session, all_product_ids)
        sku_ids = [sku.id for sku in skus]
        price_offers = await PriceOfferRepository.get_latest_for_skus(session, sku_ids)

        # Build price map: product_id -> list of PriceInfo
        price_map: dict[str, list[ProductPriceInfo]] = {}
        for offer in price_offers:
            sku = offer.store_sku
            if sku and sku.product_id:
                if sku.product_id not in price_map:
                    price_map[sku.product_id] = []

                effective_price = float(offer.discount_price or offer.regular_price or 0)
                price_map[sku.product_id].append(
                    ProductPriceInfo(
                        sku_id=sku.id,
                        chain_id=sku.chain_id,
                        chain_name=sku.chain.name if sku.chain else "Unknown",
                        product_id=sku.product_id,
                        price=effective_price,
                    )
                )

        # Build suggestion groups
        groups = []
        for category, products in suggestions_data.items():
            suggestions = []

            for p in products:
                product_id = p.get("id")
                if not product_id:
                    continue

                prices = price_map.get(product_id, [])
                min_price = min((pr.price for pr in prices), default=0.0)

                suggestions.append(
                    ProductSuggestion(
                        id=product_id,
                        title=p.get("name", ""),  # _product_to_dict uses "name"
                        image_url=p.get("image_url"),
                        is_liked=product_id in liked_ids,
                        is_cheapest=False,
                        min_price=min_price,
                        unit=None,  # not in _product_to_dict
                        prices=prices,
                    )
                )

            # Sort: liked first, then by price
            suggestions.sort(key=lambda x: (not x.is_liked, x.min_price))

            # Mark cheapest non-liked
            non_liked = [s for s in suggestions if not s.is_liked]
            if non_liked:
                non_liked[0].is_cheapest = True

            if suggestions:
                groups.append(SuggestionGroup(name=category, products=suggestions))

        return groups

    @staticmethod
    def _serialize_suggestions(groups: list[SuggestionGroup]) -> list[dict]:
        """Serialize suggestion groups to JSON-compatible dicts for storage."""
        return [asdict(g) for g in groups]
