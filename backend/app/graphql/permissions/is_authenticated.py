from typing import Any

from strawberry import Info
from strawberry.permission import BasePermission

from app.extensions.errors.auth import UnauthorizedError
from app.graphql.context.context import get_gql_context


class IsAuthenticated(BasePermission):
    message = UnauthorizedError.CODE

    def has_permission(self, source: Any, info: Info, **kwargs) -> bool:
        ctx = get_gql_context(info)
        return ctx.is_authenticated

    def on_unauthorized(self) -> None:
        raise UnauthorizedError()
