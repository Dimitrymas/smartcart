from typing import Any, Union

from fastapi import Request
from starlette.websockets import WebSocket

from app.graphql.context.context import GQLContext


async def get_context(
    request: Request = None,
    websocket: WebSocket = None,
) -> Union[GQLContext, dict[str, Any]]:
    """
    Context getter for both HTTP and WebSocket requests.

    HTTP: Uses middleware-injected request.state
    WebSocket: Returns empty dict (GQLContext is created in on_ws_connect and
               stored in context["gql_context"])
    """
    if request is not None:
        # HTTP request - use middleware-populated state
        return GQLContext(
            request_id=request.state.request_id,
            client_info=request.state.client_info,
            auth_context=request.state.auth_context,
        )

    # WebSocket - return empty dict, actual context is set in on_ws_connect
    return {}
