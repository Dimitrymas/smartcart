import strawberry
from strawberry.extensions import ParserCache, ValidationCache

from app.graphql.middlewares.error_extension import ErrorMaskExtension

from app.graphql.queries.health_queries import HealthQueries
from app.graphql.queries.chat_queries import ChatQueries
from app.graphql.queries.store_queries import StoreQueries
from app.graphql.queries.category_queries import CategoryQueries
from app.graphql.queries.list_queries import ListQueries
from app.graphql.queries.product_queries import ProductQueries

from app.graphql.mutations.ai_mutations import AIMutations
from app.graphql.mutations.auth_mutations import AuthMutations
from app.graphql.mutations.health_mutations import HealthMutations
from app.graphql.mutations.shopping_list_mutations import ShoppingListMutations
from app.graphql.mutations.chat_mutations import ChatMutations
from app.graphql.mutations.list_mutations import ListMutations
from app.graphql.mutations.product_mutations import ProductMutations
from app.graphql.mutations.user_mutations import UserMutations

from app.graphql.subscriptions.chat_subscriptions import ChatSubscriptions


@strawberry.type
class Query(HealthQueries, ChatQueries, StoreQueries, CategoryQueries, ListQueries, ProductQueries):
    pass


@strawberry.type
class Mutation(
    AuthMutations,
    HealthMutations,
    ChatMutations,
    ShoppingListMutations,
    AIMutations,
    ListMutations,
    ProductMutations,
    UserMutations,
):
    pass


@strawberry.type
class Subscription(ChatSubscriptions):
    pass


schema = strawberry.Schema(
    query=Query,
    mutation=Mutation,
    subscription=Subscription,
    extensions=[
        ErrorMaskExtension,
        ParserCache(maxsize=128),
        ValidationCache(maxsize=128),
    ],
)
