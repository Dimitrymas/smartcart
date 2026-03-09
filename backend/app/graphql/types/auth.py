import strawberry

from app.graphql.types.user import UserType


@strawberry.type(description="Tokens result")
class TokensType:
    access_token: str = strawberry.field(description="JWT access token")
    refresh_token: str = strawberry.field(description="Refresh token")
    access_token_expire: int = strawberry.field(description="Access token expiration (unix timestamp)")
    refresh_token_expire: int = strawberry.field(description="Refresh token expiration (unix timestamp)")


@strawberry.type(description="Authentication result")
class AuthResult:
    tokens: TokensType = strawberry.field(description="Tokens")
    user: UserType = strawberry.field(description="User data")


@strawberry.type(description="Google OAuth URL")
class GoogleAuthUrlResult:
    url: str = strawberry.field(description="URL to redirect to Google OAuth")
    state: str = strawberry.field(description="State for verification (save for callback)")
