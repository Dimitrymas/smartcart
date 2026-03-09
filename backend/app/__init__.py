from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from strawberry.subscriptions import GRAPHQL_TRANSPORT_WS_PROTOCOL, GRAPHQL_WS_PROTOCOL

from .config import load_settings
from .graphql.context.context_getter import get_context
from .graphql.middlewares.auth_context import AuthContextMiddleware
from .graphql.middlewares.request_id import RequestIdMiddleware
from .graphql.middlewares.user_info import UserInfoMiddleware
from .graphql.router import AuthGraphQLRouter
from .graphql.schema import schema
from .utils.lifespan import lifespan
from .utils.observability import setup_logging
from .utils.observability.ulog import set_app_identity

config = load_settings()
setup_logging(config.app.log_level, dev_pretty_errors=config.app.IS_DEV)
set_app_identity(name="api")

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,  # type: ignore
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["*", "Apollo-Require-Preflight", "x-apollo-operation-name"],
)

app.add_middleware(RequestIdMiddleware)
app.add_middleware(AuthContextMiddleware)
app.add_middleware(UserInfoMiddleware)

graphql_app = AuthGraphQLRouter(
    schema=schema,
    context_getter=get_context,
    multipart_uploads_enabled=True,
    subscription_protocols=[GRAPHQL_TRANSPORT_WS_PROTOCOL, GRAPHQL_WS_PROTOCOL],
)

app.include_router(graphql_app, prefix="/graphql")
