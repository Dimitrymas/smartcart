import asyncio
import uuid
from datetime import datetime

import strawberry
from httpx import AsyncClient
from sqlalchemy import delete
import websockets
import json

from app.models import User
from app.utils.database import Database
from app.utils.auth import hash_password, create_access_token
from app.config import load_settings

API_URL = "http://127.0.0.1:8000/graphql"
WS_URL = "ws://127.0.0.1:8000/graphql"

async def create_user(email: str) -> tuple[str, str]:
    """Create a user and return (user_id, token)"""
    async with Database.get_session() as session:
        # Cleanup
        await session.execute(delete(User).where(User.email == email))
        # await session.commit() # Handled by context
        
        user = User(
            email=email,
            password_hash=hash_password("secret"),
            google_id=None
        )
        session.add(user)
        # await session.commit()
        await session.flush()
        await session.refresh(user)
        uid = str(user.id)
    
    # Create token
    token, _ = create_access_token(uid, str(uuid.uuid4()))
    return uid, token

async def test_chat_flow():
    print("[START] Starting End-to-End Chat Test")
    await Database.init()
    
    # 1. Setup Users
    print("[USER] Creating Users...")
    u1_id, u1_token = await create_user("alice@test.com")
    u2_id, u2_token = await create_user("bob@test.com")
    print(f"   Alice: {u1_id}")
    print(f"   Bob:   {u2_id}")

    # 2. Create Chat (Alice creates chat with Bob)
    print("\n[CHAT] Alice Creating Chat...")
    query_create = """
    mutation CreateChat($userIds: [ID!]!) {
        createChat(userIds: $userIds) {
            id
            participants {
                id
                email
            }
        }
    }
    """
    
    async with AsyncClient() as client:
        # Alice creates chat
        headers = {"Authorization": f"Bearer {u1_token}"}
        resp = await client.post(API_URL, json={
            "query": query_create, 
            "variables": {"userIds": [u2_id]}
        }, headers=headers)
        
        data = resp.json()
        if "errors" in data:
            print("[FAIL] Create Chat Failed:", data["errors"])
            return
            
        chat = data["data"]["createChat"]
        chat_id = chat["id"]
        print(f"[OK] Chat Created: {chat_id}")
        print(f"   Participants: {[p['email'] for p in chat['participants']]}")

    # 3. Subscribe (Bob listens)
    print("\n[SUB] Bob Subscribing...")
    
    # Start subscription task
    sub_task = asyncio.create_task(bob_subscription(u2_token, chat_id))
    
    # Wait a bit for connection
    await asyncio.sleep(1)

    # 4. Send Message (Alice sends)
    print("\n[MSG] Alice Sending Message...")
    query_send = """
    mutation SendMessage($chatId: ID!, $text: String!) {
        sendMessage(chatId: $chatId, text: $text) {
            id
            text
            createdAt
            sender {
                email
            }
        }
    }
    """
    
    async with AsyncClient() as client:
        headers = {"Authorization": f"Bearer {u1_token}"}
        resp = await client.post(API_URL, json={
            "query": query_send, 
            "variables": {"chatId": chat_id, "text": "Hello Bob!"}
        }, headers=headers)
        
        data = resp.json()
        if "errors" in data:
            print("[FAIL] Send Message Failed:", data["errors"])
            return
            
        msg = data["data"]["sendMessage"]
        print(f"[OK] Message Sent: '{msg['text']}' (ID: {msg['id']})")

    # Wait for Bob to receive
    await sub_task

async def bob_subscription(token: str, chat_id: str):
    async with websockets.connect(WS_URL, subprotocols=["graphql-transport-ws"]) as ws:
        # Init
        await ws.send(json.dumps({
            "type": "connection_init",
            "payload": {"Authorization": f"Bearer {token}"}
        }))
        ack = await ws.recv()
        # print("Bob Auth:", ack)
        
        # Subscribe
        query = f'subscription {{ messageSent(chatId: "{chat_id}") {{ id text sender {{ email }} }} }}'
        await ws.send(json.dumps({
            "id": "1",
            "type": "subscribe",
            "payload": {"query": query}
        }))
        
        # Listen
        print("   (Bob waiting for message...)")
        try:
            resp = await asyncio.wait_for(ws.recv(), timeout=5.0)
            data = json.loads(resp)
            if data["type"] == "next":
                payload = data["payload"]["data"]["messageSent"]
                print(f"[SUCCESS] Bob Received: '{payload['text']}' from {payload['sender']['email']}")
            else:
                print("[WARN] Bob received unexpected:", data)
        except asyncio.TimeoutError:
            print("[TIMEOUT] Bob timed out waiting for message")

if __name__ == "__main__":
    asyncio.run(test_chat_flow())
