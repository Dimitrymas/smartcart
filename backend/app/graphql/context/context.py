from dataclasses import dataclass
from typing import Any, Optional

from strawberry.fastapi import BaseContext
from strawberry.types import Info

from app.extensions.request_state_models import AuthContext, ClientInfo


@dataclass
class GQLContext(BaseContext):
    request_id: str
    client_info: ClientInfo
    auth_context: Optional[AuthContext] = None

    @property
    def is_authenticated(self) -> bool:
        return self.auth_context is not None


def get_gql_context(info: Info) -> GQLContext:
    """
    Get GQLContext from Info. Works for both HTTP and WebSocket.

    HTTP: info.context is GQLContext directly
    WS: info.context is dict with "gql_context" key
    """
    ctx: Any = info.context
    if isinstance(ctx, GQLContext):
        return ctx
    return ctx["gql_context"]
