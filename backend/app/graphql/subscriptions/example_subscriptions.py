"""
Example GraphQL subscription using Redis pub/sub.

WebSocket Authentication:
-------------------------
Client must send token in connection_init payload:

Apollo Client:
```javascript
const wsLink = new GraphQLWsLink(
  createClient({
    url: 'ws://localhost:8000/graphql',
    connectionParams: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
);
```

GraphQL Playground (use connectionParams in settings):
```json
{
  "Authorization": "Bearer your-access-token"
}
```

Usage:
------
1. Subscribe in GraphQL Playground (with auth):
   subscription {
     messageReceived(channel: "my-channel")
   }

2. Publish from anywhere:
   await RedisService.publish("pubsub:my-channel", "Hello!")

3. Or from redis-cli:
   redis-cli PUBLISH "pubsub:my-channel" "Hello World"
"""
import json
from typing import AsyncGenerator

import strawberry
from strawberry.types import Info

from app.graphql.permissions.is_authenticated import IsAuthenticated
from app.services.redis_service import RedisService


@strawberry.type
class ExampleSubscriptions:
    @strawberry.subscription(
        description="Subscribe to messages on a channel (example)",
        permission_classes=[IsAuthenticated],
    )
    async def message_received(
        self,
        info: Info,  # noqa: ARG002 - required by Strawberry for permissions
        channel: str,
    ) -> AsyncGenerator[str, None]:
        """
        Example subscription that listens to a Redis pub/sub channel.

        To test:
        1. Open GraphQL Playground and run this subscription
        2. In another terminal, publish a message:
           redis-cli PUBLISH "pubsub:my-channel" "Hello World"
        """
        redis_channel = f"pubsub:{channel}"

        pubsub = await RedisService.subscribe(redis_channel)

        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    # message["data"] is already a string (decode_responses=True)
                    yield message["data"]
        finally:
            await RedisService.unsubscribe(pubsub, redis_channel)

    @strawberry.subscription(
        description="Subscribe to JSON events on a channel",
        permission_classes=[IsAuthenticated],
    )
    async def event_received(
        self,
        info: Info,
        channel: str,
    ) -> AsyncGenerator["EventPayload", None]:
        """
        Example subscription with structured JSON payload.

        Publish JSON:
        redis-cli PUBLISH "pubsub:events" '{"type":"user_joined","data":{"user":"alice"}}'
        """
        redis_channel = f"pubsub:{channel}"

        pubsub = await RedisService.subscribe(redis_channel)

        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    try:
                        data = json.loads(message["data"])
                        yield EventPayload(
                            event_type=data.get("type", "unknown"),
                            payload=json.dumps(data.get("data", {})),
                        )
                    except json.JSONDecodeError:
                        continue
        finally:
            await RedisService.unsubscribe(pubsub, redis_channel)


@strawberry.type
class EventPayload:
    event_type: str = strawberry.field(description="Event type (e.g. 'user_joined')")
    payload: str = strawberry.field(description="JSON payload as string")
