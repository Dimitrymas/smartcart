import uuid
from typing import Dict

from strawberry.fastapi import GraphQLRouter

from app.extensions.request_state_models import ClientInfo
from app.graphql.context.context import GQLContext
from app.utils.auth import verify_access_token


class AuthGraphQLRouter(GraphQLRouter):
    """
    Custom GraphQL router with WebSocket authentication support.

    Client should send connectionParams:
    {
        "Authorization": "Bearer <token>"
    }
    """

    async def on_ws_connect(self, context: Dict[str, object]):
        connection_params = context.get("connection_params", {})
        request = context.get("request")

        auth_context = None

        if isinstance(connection_params, dict):
            auth_header = connection_params.get("Authorization") or connection_params.get("authorization")

            if auth_header and auth_header.startswith("Bearer "):
                token = auth_header[len("Bearer "):]
                auth_context = verify_access_token(token)

        # Create GQLContext for WebSocket connection
        context["gql_context"] = GQLContext(
            request_id=str(uuid.uuid4()),
            client_info=ClientInfo(
                ip=request.client.host if request and request.client else "0.0.0.0",
                user_agent=request.headers.get("user-agent") if request else None,
                locale=None,
            ),
            auth_context=auth_context,
        )

        return await super().on_ws_connect(context)
