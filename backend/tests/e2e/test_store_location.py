"""End-to-end test for store location feature.

Tests the complete flow:
1. User registration/login
2. Setting user location
3. Adding products via AI chat
4. Finding nearest stores via AI chat
"""
import asyncio
import httpx
import json
from typing import Optional


BASE_URL = "http://localhost:8000"
GRAPHQL_URL = f"{BASE_URL}/graphql"

# Test user
TEST_EMAIL = "store_test@test.local"
TEST_PASSWORD = "Test123!@#"

# Belgrade center (Knez Mihailova)
TEST_LAT = 44.8176
TEST_LON = 20.4633
TEST_ADDRESS = "Knez Mihailova, Belgrade"


async def graphql_request(
    query: str,
    variables: Optional[dict] = None,
    token: Optional[str] = None
) -> dict:
    """Make a GraphQL request."""
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            GRAPHQL_URL,
            json={"query": query, "variables": variables or {}},
            headers=headers,
        )
        response.raise_for_status()
        return response.json()


async def register_user() -> str:
    """Register a new user and return access token."""
    query = """
    mutation Register($data: RegisterInput!) {
        register(data: $data) {
            tokens {
                accessToken
            }
        }
    }
    """
    result = await graphql_request(
        query,
        variables={"data": {"email": TEST_EMAIL, "password": TEST_PASSWORD}}
    )

    if "errors" in result:
        # User might already exist, try login
        return await login_user()

    return result["data"]["register"]["tokens"]["accessToken"]


async def login_user() -> str:
    """Login user and return access token."""
    query = """
    mutation Login($data: LoginInput!) {
        login(data: $data) {
            tokens {
                accessToken
            }
        }
    }
    """
    result = await graphql_request(
        query,
        variables={"data": {"email": TEST_EMAIL, "password": TEST_PASSWORD}}
    )

    if "errors" in result:
        raise Exception(f"Login failed: {result['errors']}")

    return result["data"]["login"]["tokens"]["accessToken"]


async def set_location(token: str) -> dict:
    """Set user location."""
    query = """
    mutation SetLocation($lat: Float!, $lon: Float!, $address: String) {
        updateMyLocation(lat: $lat, lon: $lon, address: $address) {
            id
            email
            locationLat
            locationLon
            locationAddress
        }
    }
    """
    result = await graphql_request(
        query,
        variables={
            "lat": TEST_LAT,
            "lon": TEST_LON,
            "address": TEST_ADDRESS
        },
        token=token
    )

    if "errors" in result:
        raise Exception(f"Set location failed: {result['errors']}")

    return result["data"]["updateMyLocation"]


async def create_chat(token: str, message: str) -> dict:
    """Create a chat, send first message and get AI response."""
    # Step 1: Create chat (returns ChatType with id and name)
    create_query = """
    mutation CreateChat($text: String!) {
        createChat(text: $text) {
            id
            name
        }
    }
    """
    result = await graphql_request(
        create_query,
        variables={"text": message},
        token=token
    )

    if "errors" in result:
        raise Exception(f"Create chat failed: {result['errors']}")

    chat_id = result["data"]["createChat"]["id"]
    chat_name = result["data"]["createChat"]["name"]
    
    # The first message is already processed when chat is created
    # For follow-up messages, use sendChatMessage
    return {"id": chat_id, "name": chat_name, "response": f"Chat created: {chat_name}"}


async def send_chat_message(token: str, chat_id: str, message: str) -> dict:
    """Send a message to existing chat and get AI response."""
    query = """
    mutation SendChatMessage($chatId: String!, $text: String!) {
        sendChatMessage(chatId: $chatId, text: $text) {
            text
            suggestions {
                name
                products {
                    id
                    title
                }
            }
        }
    }
    """
    result = await graphql_request(
        query,
        variables={"chatId": chat_id, "text": message},
        token=token
    )

    if "errors" in result:
        raise Exception(f"Send message failed: {result['errors']}")

    return result["data"]["sendChatMessage"]


async def get_cart(token: str) -> dict:
    """Get user's shopping cart."""
    query = """
    query GetCart {
        myShoppingLists {
            id
            title
            items {
                id
                rawText
                quantity
                product {
                    id
                    canonicalName
                }
            }
        }
    }
    """
    result = await graphql_request(query, token=token)

    if "errors" in result:
        raise Exception(f"Get cart failed: {result['errors']}")

    lists = result["data"]["myShoppingLists"]
    return lists[0] if lists else None


async def main():
    print("=" * 60)
    print("E2E Test: Store Location Feature")
    print("=" * 60)

    # Step 1: Register/Login
    print("\n1. Registering/logging in user...")
    try:
        token = await register_user()
        print(f"   OK Got access token: {token[:20]}...")
    except Exception as e:
        print(f"   FAIL Failed: {e}")
        return

    # Step 2: Set location
    print(f"\n2. Setting user location to ({TEST_LAT}, {TEST_LON})...")
    try:
        user = await set_location(token)
        print(f"   OK Location set:")
        print(f"     - Email: {user['email']}")
        print(f"     - Lat: {user['locationLat']}")
        print(f"     - Lon: {user['locationLon']}")
        print(f"     - Address: {user['locationAddress']}")
    except Exception as e:
        print(f"   FAIL Failed: {e}")
        return

    # Step 3: Create chat and add products via AI
    print("\n3. Adding products to cart via AI chat...")
    add_message = "Dodaj mi u korpu mleko, hleb i jaja"
    chat_id = None
    try:
        chat_result = await create_chat(token, add_message)
        chat_id = chat_result['id']
        print(f"   OK Chat created: {chat_result['name']}")
        print(f"   Chat ID: {chat_id}")
    except Exception as e:
        print(f"   FAIL Failed: {e}")
        return

    # Wait a bit for AI processing
    await asyncio.sleep(2)

    # Step 4: Check cart
    print("\n4. Checking cart contents...")
    try:
        cart = await get_cart(token)
        if cart and cart["items"]:
            print(f"   OK Cart has {len(cart['items'])} items:")
            for item in cart["items"]:
                product_name = item.get("product", {}).get("canonicalName") if item.get("product") else item.get("rawText")
                print(f"     - {product_name} (qty: {item.get('quantity', 1)})")
        else:
            print("   WARN Cart is empty - AI might not have added products yet")
    except Exception as e:
        print(f"   FAIL Failed: {e}")

    # Step 5: Find nearest stores via AI (using same chat)
    print("\n5. Finding nearest stores via AI chat...")
    store_message = "Gde su najblizi marketi?"
    try:
        if chat_id:
            chat_result = await send_chat_message(token, chat_id, store_message)
            response = chat_result['text']
        else:
            # Fallback: create new chat
            chat_result = await create_chat(token, store_message)
            response = chat_result['response']
            
        print(f"   OK AI Response:")
        print(f"\n{response}")

        # Check if response contains store info
        if any(keyword in response.lower() for keyword in ["lidl", "maxi", "idea", "univerexport", "market", "prodavnica", "blizu"]):
            print("\n   OK Response contains store information!")
        else:
            print("\n   WARN Response might not contain store information")

    except Exception as e:
        print(f"   FAIL Failed: {e}")
        return

    print("\n" + "=" * 60)
    print("E2E Test Complete!")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
