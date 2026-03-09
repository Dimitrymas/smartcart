import strawberry


@strawberry.input(description="Registration data")
class RegisterInput:
    email: str = strawberry.field(description="User email")
    password: str = strawberry.field(description="Password (minimum 8 characters)")


@strawberry.input(description="Login data")
class LoginInput:
    email: str = strawberry.field(description="User email")
    password: str = strawberry.field(description="Password")


@strawberry.input(description="Token refresh data")
class RefreshInput:
    refresh_token: str = strawberry.field(description="Refresh token")


@strawberry.input(description="Google OAuth data")
class GoogleAuthInput:
    code: str = strawberry.field(description="Authorization code from Google")
    state: str = strawberry.field(description="State for verification")
