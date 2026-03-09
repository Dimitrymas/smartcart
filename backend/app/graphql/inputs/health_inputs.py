import strawberry


@strawberry.input(description="Echo request parameters")
class EchoInput:
    message: str = strawberry.field(description="Message to echo")
