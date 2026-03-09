import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
    [_ in K]?: never;
};
export type Incremental<T> =
    | T
    | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
    ID: { input: string; output: string };
    String: { input: string; output: string };
    Boolean: { input: boolean; output: boolean };
    Int: { input: number; output: number };
    Float: { input: number; output: number };
    DateTime: { input: any; output: any };
};

/** Input for adding product to list */
export type AddProductInListInput = {
    /** Chat/List ID */
    chatId: Scalars["String"]["input"];
    /** Product ID to add */
    productId: Scalars["String"]["input"];
};

/** Add item to shopping list input */
export type AddShoppingListItemInput = {
    /** Shopping list UUID */
    listId: Scalars["String"]["input"];
    /** Price offer UUID (specific SKU + price) */
    priceOfferId: Scalars["String"]["input"];
};

export type AiChatInput = {
    lat?: InputMaybe<Scalars["Float"]["input"]>;
    lon?: InputMaybe<Scalars["Float"]["input"]>;
    message: Scalars["String"]["input"];
    threadId?: InputMaybe<Scalars["String"]["input"]>;
};

export type AiChatResult = {
    __typename?: "AiChatResult";
    message: Scalars["String"]["output"];
    threadId: Scalars["String"]["output"];
};

/** AI chat response (legacy) */
export type AiChatResultType = {
    __typename?: "AiChatResultType";
    /** AI assistant response text */
    response: Scalars["String"]["output"];
    /** Chat thread ID */
    threadId: Scalars["String"]["output"];
};

/** Authentication result */
export type AuthResult = {
    __typename?: "AuthResult";
    /** Tokens */
    tokens: TokensType;
    /** User data */
    user: UserType;
};

/** Shopping cart summary */
export type CartSummaryType = {
    __typename?: "CartSummaryType";
    /** Number of items in cart */
    itemsCount: Scalars["Int"]["output"];
    /** Total estimated cost */
    totalAmount: Scalars["Float"]["output"];
};

/** Category tree node with children */
export type CategoryTreeNode = {
    __typename?: "CategoryTreeNode";
    /** Subcategories */
    children: Array<CategoryTreeNode>;
    /** Category code */
    code: Scalars["Int"]["output"];
    /** Nesting level */
    depth: Scalars["Int"]["output"];
    /** Category UUID */
    id: Scalars["String"]["output"];
    /** Category name */
    name: Scalars["String"]["output"];
};

/** Product category */
export type CategoryType = {
    __typename?: "CategoryType";
    /** Category code (from CSV import) */
    code: Scalars["Int"]["output"];
    /** Creation date */
    createdAt: Scalars["DateTime"]["output"];
    /** Nesting level (0=root, 1=subcategory) */
    depth: Scalars["Int"]["output"];
    /** Category UUID */
    id: Scalars["String"]["output"];
    /** Category name */
    name: Scalars["String"]["output"];
    /** Parent category ID */
    parentId?: Maybe<Scalars["String"]["output"]>;
};

/** Category with breadcrumb navigation */
export type CategoryWithBreadcrumbs = {
    __typename?: "CategoryWithBreadcrumbs";
    /** Ancestors from root to parent */
    breadcrumbs: Array<CategoryType>;
    /** Current category */
    category: CategoryType;
};

/** Input for changing product in list */
export type ChangeProductInput = {
    /** Shopping list item ID */
    listProductId: Scalars["String"]["input"];
    /** New product ID (if replacing product) */
    newProductId?: InputMaybe<Scalars["String"]["input"]>;
    /** New store chain ID (if changing shop) */
    newShopId?: InputMaybe<Scalars["String"]["input"]>;
};

/** Chat message with optional suggestions */
export type ChatMessageType = {
    __typename?: "ChatMessageType";
    /** Message UUID */
    id: Scalars["String"]["output"];
    /** Message role (user/assistant/system) */
    role: Scalars["String"]["output"];
    /** Product suggestions (only for AI messages) */
    suggestions?: Maybe<Array<ChatResponseSuggestionType>>;
    /** Message text */
    text: Scalars["String"]["output"];
};

/** Product suggestion group from AI */
export type ChatResponseSuggestionType = {
    __typename?: "ChatResponseSuggestionType";
    /** Suggestion group name (e.g., 'Vegetables', 'Cheese') */
    name: Scalars["String"]["output"];
    /** Products in this suggestion */
    products: Array<ProductType>;
};

/** AI chat response with suggestions */
export type ChatResponseType = {
    __typename?: "ChatResponseType";
    /** Product suggestions grouped by category */
    suggestions: Array<ChatResponseSuggestionType>;
    /** AI response text */
    text: Scalars["String"]["output"];
};

/** Chat thread (legacy) */
export type ChatThreadType = {
    __typename?: "ChatThreadType";
    /** Creation timestamp */
    createdAt: Scalars["DateTime"]["output"];
    /** Thread UUID */
    id: Scalars["String"]["output"];
    /** Last message timestamp */
    lastMessageAt?: Maybe<Scalars["DateTime"]["output"]>;
    /** Thread title */
    title?: Maybe<Scalars["String"]["output"]>;
};

/** Chat (simplified) */
export type ChatType = {
    __typename?: "ChatType";
    /** Chat UUID */
    id: Scalars["String"]["output"];
    /** Chat name (AI-generated) */
    name?: Maybe<Scalars["String"]["output"]>;
};

/** Clear shopping list (remove all items) input */
export type ClearShoppingListInput = {
    /** Shopping list UUID */
    listId: Scalars["String"]["input"];
};

/** Create chat thread input */
export type CreateThreadInput = {
    /** Optional thread title */
    title?: InputMaybe<Scalars["String"]["input"]>;
};

/** Echo request parameters */
export type EchoInput = {
    /** Message to echo */
    message: Scalars["String"]["input"];
};

/** Google OAuth data */
export type GoogleAuthInput = {
    /** Authorization code from Google */
    code: Scalars["String"]["input"];
    /** State for verification */
    state: Scalars["String"]["input"];
};

/** Google OAuth URL */
export type GoogleAuthUrlResult = {
    __typename?: "GoogleAuthUrlResult";
    /** State for verification (save for callback) */
    state: Scalars["String"]["output"];
    /** URL to redirect to Google OAuth */
    url: Scalars["String"]["output"];
};

/** Health check result */
export type HealthResult = {
    __typename?: "HealthResult";
    /** Additional message */
    message?: Maybe<Scalars["String"]["output"]>;
    /** Service status */
    status: Scalars["String"]["output"];
    /** Response timestamp */
    timestamp: Scalars["DateTime"]["output"];
};

/** Product item in a shopping list */
export type ListProductType = {
    __typename?: "ListProductType";
    /** Quantity added */
    count: Scalars["Int"]["output"];
    /** Shopping list item ID */
    id: Scalars["String"]["output"];
    /** Whether item is already taken/checked */
    isTaken: Scalars["Boolean"]["output"];
    /** Shopping list ID */
    listId: Scalars["String"]["output"];
    /** Full product data */
    product: ProductType;
    /** Product ID */
    productId: Scalars["String"]["output"];
    /** Selected store chain ID */
    shopId: Scalars["String"]["output"];
};

/** Complete shopping list with grouping */
export type ListType = {
    __typename?: "ListType";
    /** Items grouped by store chain */
    byShop: Array<ShopListType>;
    /** Chat ID (same as list ID) */
    chatId: Scalars["String"]["output"];
    /** All items in list */
    total: Array<ListProductType>;
};

/** Login data */
export type LoginInput = {
    /** User email */
    email: Scalars["String"]["input"];
    /** Password */
    password: Scalars["String"]["input"];
};

export type Mutation = {
    __typename?: "Mutation";
    /** Add product to list (auto-selects cheapest shop) */
    addProductInList: ListType;
    /** Add item to shopping list (quantity is always 1) */
    addShoppingListItem: CartSummaryType;
    /** Send a message to AI assistant and get a response */
    aiChat: AiChatResult;
    /** Authenticate with Google */
    authGoogle: AuthResult;
    /** Change product count by delta */
    changeProductCountInList: ListType;
    /** Change product shop or replace with another product */
    changeProductInList: ListType;
    /** Like or unlike a product */
    changeProductIsLiked: Scalars["Boolean"]["output"];
    /** Mark product as taken/not taken */
    changeProductIsTaken: ListType;
    /** Clear shopping list by removing all items */
    clearShoppingList: CartSummaryType;
    /** Create a new chat with first message (AI generates chat name) */
    createChat: ChatType;
    /** Create a new chat thread (legacy) */
    createThread: ChatThreadType;
    /** Delete a chat thread */
    deleteThread: Scalars["Boolean"]["output"];
    /** Echo request with message */
    echo: HealthResult;
    /** Get Google OAuth URL */
    googleAuthUrl: GoogleAuthUrlResult;
    /** Login */
    login: AuthResult;
    /** Refresh tokens */
    refreshTokens: TokensType;
    /** Register new user */
    register: AuthResult;
    /** Remove product from list */
    removeProductFromList: ListType;
    /** Remove item from shopping list completely */
    removeShoppingListItem: CartSummaryType;
    /** Send message to AI assistant and get response */
    sendAiMessage: AiChatResultType;
    /** Send message to chat and get AI response with suggestions */
    sendChatMessage: ChatResponseType;
    /** Send a message to a chat thread (legacy) */
    sendMessage: ChatMessageType;
    /** Update user's location */
    updateMyLocation: UserType;
    /** Update item quantity by delta. Item is removed if quantity becomes <= 0 */
    updateShoppingListItemQuantity: CartSummaryType;
};

export type MutationAddProductInListArgs = {
    data: AddProductInListInput;
};

export type MutationAddShoppingListItemArgs = {
    data: AddShoppingListItemInput;
};

export type MutationAiChatArgs = {
    data: AiChatInput;
};

export type MutationAuthGoogleArgs = {
    data: GoogleAuthInput;
};

export type MutationChangeProductCountInListArgs = {
    delta: Scalars["Int"]["input"];
    listProductId: Scalars["String"]["input"];
};

export type MutationChangeProductInListArgs = {
    data: ChangeProductInput;
};

export type MutationChangeProductIsLikedArgs = {
    isLiked: Scalars["Boolean"]["input"];
    productId: Scalars["String"]["input"];
};

export type MutationChangeProductIsTakenArgs = {
    isTaken: Scalars["Boolean"]["input"];
    listProductId: Scalars["String"]["input"];
};

export type MutationClearShoppingListArgs = {
    data: ClearShoppingListInput;
};

export type MutationCreateChatArgs = {
    text: Scalars["String"]["input"];
};

export type MutationCreateThreadArgs = {
    data: CreateThreadInput;
};

export type MutationDeleteThreadArgs = {
    threadId: Scalars["String"]["input"];
};

export type MutationEchoArgs = {
    data: EchoInput;
};

export type MutationLoginArgs = {
    data: LoginInput;
};

export type MutationRefreshTokensArgs = {
    data: RefreshInput;
};

export type MutationRegisterArgs = {
    data: RegisterInput;
};

export type MutationRemoveProductFromListArgs = {
    listProductId: Scalars["String"]["input"];
};

export type MutationRemoveShoppingListItemArgs = {
    data: RemoveShoppingListItemInput;
};

export type MutationSendAiMessageArgs = {
    data: SendAiMessageInput;
};

export type MutationSendChatMessageArgs = {
    chatId: Scalars["String"]["input"];
    text: Scalars["String"]["input"];
};

export type MutationSendMessageArgs = {
    data: SendMessageInput;
};

export type MutationUpdateMyLocationArgs = {
    address?: InputMaybe<Scalars["String"]["input"]>;
    lat: Scalars["Float"]["input"];
    lon: Scalars["Float"]["input"];
};

export type MutationUpdateShoppingListItemQuantityArgs = {
    data: UpdateShoppingListItemQuantityInput;
};

/** Nearest store from a chain with distance */
export type NearestStoreType = {
    __typename?: "NearestStoreType";
    /** Store chain */
    chain: StoreChainType;
    /** Distance in meters */
    distanceM: Scalars["Float"]["output"];
    /** Store location */
    store: StoreLocationType;
};

/** Product price in a specific store chain */
export type ProductShopItemType = {
    __typename?: "ProductShopItemType";
    /** Store SKU ID */
    id: Scalars["String"]["output"];
    /** Effective price (discount or regular) */
    price: Scalars["Float"]["output"];
    /** Product ID */
    productId: Scalars["String"]["output"];
    /** Store chain ID */
    shopId: Scalars["String"]["output"];
    /** Store chain name (Lidl, Maxi, etc.) */
    shopName: Scalars["String"]["output"];
};

/** Product with prices and user data */
export type ProductType = {
    __typename?: "ProductType";
    /** Quantity added to cart */
    count: Scalars["Int"]["output"];
    /** Product UUID */
    id: Scalars["String"]["output"];
    /** Image URL */
    image?: Maybe<Scalars["String"]["output"]>;
    /** Flag indicating this is the cheapest option in context */
    isCheapest: Scalars["Boolean"]["output"];
    /** Whether user liked this product */
    isLiked: Scalars["Boolean"]["output"];
    /** Minimum price across all chains */
    price: Scalars["Float"]["output"];
    /** Prices across all store chains */
    prices: Array<ProductShopItemType>;
    /** Product name */
    title: Scalars["String"]["output"];
    /** Unit of measurement (kg, g, l) */
    unit?: Maybe<Scalars["String"]["output"]>;
};

export type Query = {
    __typename?: "Query";
    /** Get all root categories */
    categories: Array<CategoryType>;
    /** Get category by ID */
    category?: Maybe<CategoryType>;
    /** Get subcategories of a category */
    categoryChildren: Array<CategoryType>;
    /** Get full category tree */
    categoryTree: Array<CategoryTreeNode>;
    /** Get category with breadcrumbs */
    categoryWithBreadcrumbs?: Maybe<CategoryWithBreadcrumbs>;
    /** Get a single chat by ID */
    chat?: Maybe<ChatType>;
    /** Get messages from a chat thread (legacy) */
    chatMessages: Array<ChatMessageType>;
    /** Get a chat thread by ID (legacy) */
    chatThread?: Maybe<ChatThreadType>;
    /** List user's chat threads (legacy) */
    chatThreads: Array<ChatThreadType>;
    /** Get all user's chats */
    chats: Array<ChatType>;
    /** Get messages from a chat with pagination */
    getChatMessages: Array<ChatMessageType>;
    /** Get shopping list for a chat */
    listByChat: ListType;
    /** Get nearest stores for a chat's shopping list */
    nearestStoresByChat: Array<NearestStoreType>;
    /** Get nearest store from each chain where plan's shopping list products are sold */
    nearestStoresFromPlan: Array<NearestStoreType>;
    /** Check service availability */
    ping: HealthResult;
    /** Generate Google Maps route link */
    routeLink: RouteLinkResult;
    /** Get similar products from same subcategory with matching words */
    similarProducts: Array<ProductType>;
};

export type QueryCategoryArgs = {
    id: Scalars["String"]["input"];
};

export type QueryCategoryChildrenArgs = {
    parentId: Scalars["String"]["input"];
};

export type QueryCategoryWithBreadcrumbsArgs = {
    id: Scalars["String"]["input"];
};

export type QueryChatArgs = {
    chatId: Scalars["String"]["input"];
};

export type QueryChatMessagesArgs = {
    limit?: Scalars["Int"]["input"];
    offset?: Scalars["Int"]["input"];
    threadId: Scalars["String"]["input"];
};

export type QueryChatThreadArgs = {
    threadId: Scalars["String"]["input"];
};

export type QueryChatThreadsArgs = {
    limit?: Scalars["Int"]["input"];
    offset?: Scalars["Int"]["input"];
};

export type QueryGetChatMessagesArgs = {
    chatId: Scalars["String"]["input"];
    limit?: Scalars["Int"]["input"];
    skip?: Scalars["Int"]["input"];
};

export type QueryListByChatArgs = {
    chatId: Scalars["String"]["input"];
};

export type QueryNearestStoresByChatArgs = {
    chatId: Scalars["String"]["input"];
    lat?: InputMaybe<Scalars["Float"]["input"]>;
    lon?: InputMaybe<Scalars["Float"]["input"]>;
    radiusM?: Scalars["Int"]["input"];
};

export type QueryNearestStoresFromPlanArgs = {
    planId: Scalars["String"]["input"];
    radiusM?: Scalars["Int"]["input"];
};

export type QueryRouteLinkArgs = {
    mode?: Scalars["String"]["input"];
    originLat: Scalars["Float"]["input"];
    originLon: Scalars["Float"]["input"];
    shoppingListId?: InputMaybe<Scalars["String"]["input"]>;
    storeLocationIds?: InputMaybe<Array<Scalars["String"]["input"]>>;
};

export type QuerySimilarProductsArgs = {
    productId: Scalars["String"]["input"];
};

/** Token refresh data */
export type RefreshInput = {
    /** Refresh token */
    refreshToken: Scalars["String"]["input"];
};

/** Registration data */
export type RegisterInput = {
    /** User email */
    email: Scalars["String"]["input"];
    /** Password (minimum 8 characters) */
    password: Scalars["String"]["input"];
};

/** Remove item from shopping list input */
export type RemoveShoppingListItemInput = {
    /** Shopping list UUID */
    listId: Scalars["String"]["input"];
    /** Price offer UUID */
    priceOfferId: Scalars["String"]["input"];
};

/** Route link result with ordered stores */
export type RouteLinkResult = {
    __typename?: "RouteLinkResult";
    /** Ordered list of stores in the route */
    orderedStores: Array<StoreLocationType>;
    /** Google Maps URL */
    url: Scalars["String"]["output"];
};

/** Send AI chat message input */
export type SendAiMessageInput = {
    /** User message content */
    content: Scalars["String"]["input"];
    /** User latitude for location-based features */
    lat?: InputMaybe<Scalars["Float"]["input"]>;
    /** User longitude for location-based features */
    lon?: InputMaybe<Scalars["Float"]["input"]>;
    /** Thread ID (creates new if not provided) */
    threadId?: InputMaybe<Scalars["String"]["input"]>;
};

/** Send message input */
export type SendMessageInput = {
    /** Message content */
    content: Scalars["String"]["input"];
    /** Target thread ID */
    threadId: Scalars["String"]["input"];
};

/** Products grouped by store chain */
export type ShopListType = {
    __typename?: "ShopListType";
    /** How many products from total list are available in this shop (for shop mode: 'X of Y') */
    availableCount: Scalars["Int"]["output"];
    /** Products in this store */
    items: Array<ListProductType>;
    /** Store chain name */
    name: Scalars["String"]["output"];
    /** Number of products selected from this shop (for All Shop mode: 'X of Y') */
    selectedCount: Scalars["Int"]["output"];
    /** Store chain ID */
    shopId: Scalars["String"]["output"];
    /** Total products in the shopping list */
    totalCount: Scalars["Int"]["output"];
};

/** Store chain (Lidl, Maxi, Idea) */
export type StoreChainType = {
    __typename?: "StoreChainType";
    /** Chain UUID */
    id: Scalars["String"]["output"];
    /** Chain name */
    name: Scalars["String"]["output"];
};

/** Physical store location */
export type StoreLocationType = {
    __typename?: "StoreLocationType";
    /** Street address */
    address?: Maybe<Scalars["String"]["output"]>;
    /** Chain UUID */
    chainId: Scalars["String"]["output"];
    /** City name */
    city?: Maybe<Scalars["String"]["output"]>;
    /** Location UUID */
    id: Scalars["String"]["output"];
    /** Whether store is active */
    isActive: Scalars["Boolean"]["output"];
    /** Latitude coordinate */
    latitude?: Maybe<Scalars["Float"]["output"]>;
    /** Longitude coordinate */
    longitude?: Maybe<Scalars["Float"]["output"]>;
    /** Store name */
    name?: Maybe<Scalars["String"]["output"]>;
};

export type Subscription = {
    __typename?: "Subscription";
    /** Subscribe to new messages in a chat thread */
    messageReceived: ChatMessageType;
};

export type SubscriptionMessageReceivedArgs = {
    threadId: Scalars["String"]["input"];
};

/** Tokens result */
export type TokensType = {
    __typename?: "TokensType";
    /** JWT access token */
    accessToken: Scalars["String"]["output"];
    /** Access token expiration (unix timestamp) */
    accessTokenExpire: Scalars["Int"]["output"];
    /** Refresh token */
    refreshToken: Scalars["String"]["output"];
    /** Refresh token expiration (unix timestamp) */
    refreshTokenExpire: Scalars["Int"]["output"];
};

/** Update item quantity input */
export type UpdateShoppingListItemQuantityInput = {
    /** Change amount: 1 to increment, -1 to decrement */
    delta: Scalars["Int"]["input"];
    /** Shopping list UUID */
    listId: Scalars["String"]["input"];
    /** Price offer UUID */
    priceOfferId: Scalars["String"]["input"];
};

/** User */
export type UserType = {
    __typename?: "UserType";
    /** Registration date */
    createdAt: Scalars["DateTime"]["output"];
    /** User email */
    email: Scalars["String"]["output"];
    /** User UUID */
    id: Scalars["String"]["output"];
    /** User street address */
    locationAddress?: Maybe<Scalars["String"]["output"]>;
    /** User latitude */
    locationLat?: Maybe<Scalars["Float"]["output"]>;
    /** User longitude */
    locationLon?: Maybe<Scalars["Float"]["output"]>;
};

export type UserFragment = {
    __typename?: "UserType";
    id: string;
    email: string;
    createdAt: any;
    locationAddress?: string | null;
    locationLat?: number | null;
    locationLon?: number | null;
};

export type AuthTokensFragment = {
    __typename?: "TokensType";
    accessToken: string;
    refreshToken: string;
    accessTokenExpire: number;
    refreshTokenExpire: number;
};

export type AuthResultFragment = {
    __typename?: "AuthResult";
    user: {
        __typename?: "UserType";
        id: string;
        email: string;
        createdAt: any;
        locationAddress?: string | null;
        locationLat?: number | null;
        locationLon?: number | null;
    };
    tokens: {
        __typename?: "TokensType";
        accessToken: string;
        refreshToken: string;
        accessTokenExpire: number;
        refreshTokenExpire: number;
    };
};

export type ChatFragment = { __typename?: "ChatType"; id: string; name?: string | null };

export type ChatMessageFragment = {
    __typename?: "ChatMessageType";
    id: string;
    role: string;
    text: string;
    suggestions?: Array<{
        __typename?: "ChatResponseSuggestionType";
        name: string;
        products: Array<{
            __typename?: "ProductType";
            id: string;
            title: string;
            image?: string | null;
            isLiked: boolean;
            isCheapest: boolean;
            count: number;
            unit?: string | null;
            price: number;
            prices: Array<{
                __typename?: "ProductShopItemType";
                id: string;
                shopId: string;
                shopName: string;
                productId: string;
                price: number;
            }>;
        }>;
    }> | null;
};

export type ChatResponseSuggestionFragment = {
    __typename?: "ChatResponseSuggestionType";
    name: string;
    products: Array<{
        __typename?: "ProductType";
        id: string;
        title: string;
        image?: string | null;
        isLiked: boolean;
        isCheapest: boolean;
        count: number;
        unit?: string | null;
        price: number;
        prices: Array<{
            __typename?: "ProductShopItemType";
            id: string;
            shopId: string;
            shopName: string;
            productId: string;
            price: number;
        }>;
    }>;
};

export type ProductShopItemFragment = {
    __typename?: "ProductShopItemType";
    id: string;
    shopId: string;
    shopName: string;
    productId: string;
    price: number;
};

export type ProductFragment = {
    __typename?: "ProductType";
    id: string;
    title: string;
    image?: string | null;
    isLiked: boolean;
    isCheapest: boolean;
    count: number;
    unit?: string | null;
    price: number;
    prices: Array<{
        __typename?: "ProductShopItemType";
        id: string;
        shopId: string;
        shopName: string;
        productId: string;
        price: number;
    }>;
};

export type ListProductFragment = {
    __typename?: "ListProductType";
    id: string;
    count: number;
    isTaken: boolean;
    listId: string;
    shopId: string;
    productId: string;
    product: {
        __typename?: "ProductType";
        id: string;
        title: string;
        image?: string | null;
        isLiked: boolean;
        isCheapest: boolean;
        count: number;
        unit?: string | null;
        price: number;
        prices: Array<{
            __typename?: "ProductShopItemType";
            id: string;
            shopId: string;
            shopName: string;
            productId: string;
            price: number;
        }>;
    };
};

export type ShopListFragment = {
    __typename?: "ShopListType";
    shopId: string;
    name: string;
    selectedCount: number;
    totalCount: number;
    availableCount: number;
    items: Array<{
        __typename?: "ListProductType";
        id: string;
        count: number;
        isTaken: boolean;
        listId: string;
        shopId: string;
        productId: string;
        product: {
            __typename?: "ProductType";
            id: string;
            title: string;
            image?: string | null;
            isLiked: boolean;
            isCheapest: boolean;
            count: number;
            unit?: string | null;
            price: number;
            prices: Array<{
                __typename?: "ProductShopItemType";
                id: string;
                shopId: string;
                shopName: string;
                productId: string;
                price: number;
            }>;
        };
    }>;
};

export type ShoppingListFragment = {
    __typename?: "ListType";
    chatId: string;
    total: Array<{
        __typename?: "ListProductType";
        id: string;
        count: number;
        isTaken: boolean;
        listId: string;
        shopId: string;
        productId: string;
        product: {
            __typename?: "ProductType";
            id: string;
            title: string;
            image?: string | null;
            isLiked: boolean;
            isCheapest: boolean;
            count: number;
            unit?: string | null;
            price: number;
            prices: Array<{
                __typename?: "ProductShopItemType";
                id: string;
                shopId: string;
                shopName: string;
                productId: string;
                price: number;
            }>;
        };
    }>;
    byShop: Array<{
        __typename?: "ShopListType";
        shopId: string;
        name: string;
        selectedCount: number;
        totalCount: number;
        availableCount: number;
        items: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
    }>;
};

export type RegisterMutationVariables = Exact<{
    data: RegisterInput;
}>;

export type RegisterMutation = {
    __typename?: "Mutation";
    register: {
        __typename?: "AuthResult";
        user: {
            __typename?: "UserType";
            id: string;
            email: string;
            createdAt: any;
            locationAddress?: string | null;
            locationLat?: number | null;
            locationLon?: number | null;
        };
        tokens: {
            __typename?: "TokensType";
            accessToken: string;
            refreshToken: string;
            accessTokenExpire: number;
            refreshTokenExpire: number;
        };
    };
};

export type GoogleAuthUrlMutationVariables = Exact<{ [key: string]: never }>;

export type GoogleAuthUrlMutation = {
    __typename?: "Mutation";
    googleAuthUrl: { __typename?: "GoogleAuthUrlResult"; url: string; state: string };
};

export type AuthGoogleMutationVariables = Exact<{
    data: GoogleAuthInput;
}>;

export type AuthGoogleMutation = {
    __typename?: "Mutation";
    authGoogle: {
        __typename?: "AuthResult";
        user: {
            __typename?: "UserType";
            id: string;
            email: string;
            createdAt: any;
            locationAddress?: string | null;
            locationLat?: number | null;
            locationLon?: number | null;
        };
        tokens: {
            __typename?: "TokensType";
            accessToken: string;
            refreshToken: string;
            accessTokenExpire: number;
            refreshTokenExpire: number;
        };
    };
};

export type UpdateMyLocationMutationVariables = Exact<{
    lat: Scalars["Float"]["input"];
    lon: Scalars["Float"]["input"];
    address?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type UpdateMyLocationMutation = {
    __typename?: "Mutation";
    updateMyLocation: {
        __typename?: "UserType";
        id: string;
        email: string;
        createdAt: any;
        locationAddress?: string | null;
        locationLat?: number | null;
        locationLon?: number | null;
    };
};

export type CreateChatMutationVariables = Exact<{
    text: Scalars["String"]["input"];
}>;

export type CreateChatMutation = {
    __typename?: "Mutation";
    createChat: { __typename?: "ChatType"; id: string; name?: string | null };
};

export type SendChatMessageMutationVariables = Exact<{
    chatId: Scalars["String"]["input"];
    text: Scalars["String"]["input"];
}>;

export type SendChatMessageMutation = {
    __typename?: "Mutation";
    sendChatMessage: {
        __typename?: "ChatResponseType";
        text: string;
        suggestions: Array<{
            __typename?: "ChatResponseSuggestionType";
            name: string;
            products: Array<{
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            }>;
        }>;
    };
};

export type ChatResponseFragment = {
    __typename?: "ChatResponseType";
    text: string;
    suggestions: Array<{
        __typename?: "ChatResponseSuggestionType";
        name: string;
        products: Array<{
            __typename?: "ProductType";
            id: string;
            title: string;
            image?: string | null;
            isLiked: boolean;
            isCheapest: boolean;
            count: number;
            unit?: string | null;
            price: number;
            prices: Array<{
                __typename?: "ProductShopItemType";
                id: string;
                shopId: string;
                shopName: string;
                productId: string;
                price: number;
            }>;
        }>;
    }>;
};

export type ChangeProductCountInListMutationVariables = Exact<{
    listProductId: Scalars["String"]["input"];
    delta: Scalars["Int"]["input"];
}>;

export type ChangeProductCountInListMutation = {
    __typename?: "Mutation";
    changeProductCountInList: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type ChangeProductIsTakenMutationVariables = Exact<{
    listProductId: Scalars["String"]["input"];
    isTaken: Scalars["Boolean"]["input"];
}>;

export type ChangeProductIsTakenMutation = {
    __typename?: "Mutation";
    changeProductIsTaken: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type RemoveProductFromListMutationVariables = Exact<{
    listProductId: Scalars["String"]["input"];
}>;

export type RemoveProductFromListMutation = {
    __typename?: "Mutation";
    removeProductFromList: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type AddProductInListMutationVariables = Exact<{
    chatId: Scalars["String"]["input"];
    productId: Scalars["String"]["input"];
}>;

export type AddProductInListMutation = {
    __typename?: "Mutation";
    addProductInList: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type ChangeProductIsLikedMutationVariables = Exact<{
    productId: Scalars["String"]["input"];
    isLiked: Scalars["Boolean"]["input"];
}>;

export type ChangeProductIsLikedMutation = {
    __typename?: "Mutation";
    changeProductIsLiked: boolean;
};

export type ChangeProductInListMutationVariables = Exact<{
    listProductId: Scalars["String"]["input"];
    newProductId?: InputMaybe<Scalars["String"]["input"]>;
    newShopId?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type ChangeProductInListMutation = {
    __typename?: "Mutation";
    changeProductInList: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type LoginMutationVariables = Exact<{
    data: LoginInput;
}>;

export type LoginMutation = {
    __typename?: "Mutation";
    login: {
        __typename?: "AuthResult";
        user: {
            __typename?: "UserType";
            id: string;
            email: string;
            createdAt: any;
            locationAddress?: string | null;
            locationLat?: number | null;
            locationLon?: number | null;
        };
        tokens: {
            __typename?: "TokensType";
            accessToken: string;
            refreshToken: string;
            accessTokenExpire: number;
            refreshTokenExpire: number;
        };
    };
};

export type RefreshTokensMutationVariables = Exact<{
    data: RefreshInput;
}>;

export type RefreshTokensMutation = {
    __typename?: "Mutation";
    refreshTokens: {
        __typename?: "TokensType";
        accessToken: string;
        refreshToken: string;
        accessTokenExpire: number;
        refreshTokenExpire: number;
    };
};

export type ChatsQueryVariables = Exact<{ [key: string]: never }>;

export type ChatsQuery = {
    __typename?: "Query";
    chats: Array<{ __typename?: "ChatType"; id: string; name?: string | null }>;
};

export type ChatQueryVariables = Exact<{
    chatId: Scalars["String"]["input"];
}>;

export type ChatQuery = {
    __typename?: "Query";
    chat?: { __typename?: "ChatType"; id: string; name?: string | null } | null;
};

export type GetChatMessagesQueryVariables = Exact<{
    chatId: Scalars["String"]["input"];
    limit?: Scalars["Int"]["input"];
    skip?: Scalars["Int"]["input"];
}>;

export type GetChatMessagesQuery = {
    __typename?: "Query";
    getChatMessages: Array<{
        __typename?: "ChatMessageType";
        id: string;
        role: string;
        text: string;
        suggestions?: Array<{
            __typename?: "ChatResponseSuggestionType";
            name: string;
            products: Array<{
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            }>;
        }> | null;
    }>;
};

export type ListByChatQueryVariables = Exact<{
    chatId: Scalars["String"]["input"];
}>;

export type ListByChatQuery = {
    __typename?: "Query";
    listByChat: {
        __typename?: "ListType";
        chatId: string;
        total: Array<{
            __typename?: "ListProductType";
            id: string;
            count: number;
            isTaken: boolean;
            listId: string;
            shopId: string;
            productId: string;
            product: {
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            };
        }>;
        byShop: Array<{
            __typename?: "ShopListType";
            shopId: string;
            name: string;
            selectedCount: number;
            totalCount: number;
            availableCount: number;
            items: Array<{
                __typename?: "ListProductType";
                id: string;
                count: number;
                isTaken: boolean;
                listId: string;
                shopId: string;
                productId: string;
                product: {
                    __typename?: "ProductType";
                    id: string;
                    title: string;
                    image?: string | null;
                    isLiked: boolean;
                    isCheapest: boolean;
                    count: number;
                    unit?: string | null;
                    price: number;
                    prices: Array<{
                        __typename?: "ProductShopItemType";
                        id: string;
                        shopId: string;
                        shopName: string;
                        productId: string;
                        price: number;
                    }>;
                };
            }>;
        }>;
    };
};

export type NearestStoresByChatQueryVariables = Exact<{
    chatId: Scalars["String"]["input"];
    radiusM?: Scalars["Int"]["input"];
}>;

export type NearestStoresByChatQuery = {
    __typename?: "Query";
    nearestStoresByChat: Array<{
        __typename?: "NearestStoreType";
        distanceM: number;
        chain: { __typename?: "StoreChainType"; id: string; name: string };
        store: {
            __typename?: "StoreLocationType";
            id: string;
            name?: string | null;
            address?: string | null;
            city?: string | null;
            latitude?: number | null;
            longitude?: number | null;
        };
    }>;
};

export type SimilarProductsQueryVariables = Exact<{
    productId: Scalars["String"]["input"];
}>;

export type SimilarProductsQuery = {
    __typename?: "Query";
    similarProducts: Array<{
        __typename?: "ProductType";
        id: string;
        title: string;
        image?: string | null;
        isLiked: boolean;
        isCheapest: boolean;
        count: number;
        unit?: string | null;
        price: number;
        prices: Array<{
            __typename?: "ProductShopItemType";
            id: string;
            shopId: string;
            shopName: string;
            productId: string;
            price: number;
        }>;
    }>;
};

export type MessageReceivedSubscriptionVariables = Exact<{
    threadId: Scalars["String"]["input"];
}>;

export type MessageReceivedSubscription = {
    __typename?: "Subscription";
    messageReceived: {
        __typename?: "ChatMessageType";
        id: string;
        role: string;
        text: string;
        suggestions?: Array<{
            __typename?: "ChatResponseSuggestionType";
            name: string;
            products: Array<{
                __typename?: "ProductType";
                id: string;
                title: string;
                image?: string | null;
                isLiked: boolean;
                isCheapest: boolean;
                count: number;
                unit?: string | null;
                price: number;
                prices: Array<{
                    __typename?: "ProductShopItemType";
                    id: string;
                    shopId: string;
                    shopName: string;
                    productId: string;
                    price: number;
                }>;
            }>;
        }> | null;
    };
};

export const UserFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<UserFragment, unknown>;
export const AuthTokensFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<AuthTokensFragment, unknown>;
export const AuthResultFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthResult" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "AuthResult" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "user" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "User" } },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "tokens" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthTokens" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<AuthResultFragment, unknown>;
export const ChatFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Chat" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatFragment, unknown>;
export const ProductShopItemFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ProductShopItemFragment, unknown>;
export const ProductFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ProductFragment, unknown>;
export const ChatResponseSuggestionFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatResponseSuggestionFragment, unknown>;
export const ChatMessageFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatMessage" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatMessageType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "role" } },
                    { kind: "Field", name: { kind: "Name", value: "text" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "suggestions" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponseSuggestion" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatMessageFragment, unknown>;
export const ListProductFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ListProductFragment, unknown>;
export const ShopListFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ShopListFragment, unknown>;
export const ShoppingListFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ShoppingListFragment, unknown>;
export const ChatResponseFragmentDoc = {
    kind: "Document",
    definitions: [
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponse" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatResponseType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "text" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "suggestions" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponseSuggestion" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatResponseFragment, unknown>;
export const RegisterDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "register" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "data" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "RegisterInput" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "register" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: { kind: "Variable", name: { kind: "Name", value: "data" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthResult" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthResult" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "AuthResult" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "user" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "User" } },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "tokens" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthTokens" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<RegisterMutation, RegisterMutationVariables>;
export const GoogleAuthUrlDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "googleAuthUrl" },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "googleAuthUrl" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "Field", name: { kind: "Name", value: "url" } },
                                { kind: "Field", name: { kind: "Name", value: "state" } },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<GoogleAuthUrlMutation, GoogleAuthUrlMutationVariables>;
export const AuthGoogleDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "authGoogle" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "data" } },
                    type: {
                        kind: "NonNullType",
                        type: {
                            kind: "NamedType",
                            name: { kind: "Name", value: "GoogleAuthInput" },
                        },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "authGoogle" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: { kind: "Variable", name: { kind: "Name", value: "data" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthResult" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthResult" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "AuthResult" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "user" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "User" } },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "tokens" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthTokens" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<AuthGoogleMutation, AuthGoogleMutationVariables>;
export const UpdateMyLocationDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "updateMyLocation" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "lat" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Float" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "lon" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Float" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "address" } },
                    type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "updateMyLocation" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "lat" },
                                value: { kind: "Variable", name: { kind: "Name", value: "lat" } },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "lon" },
                                value: { kind: "Variable", name: { kind: "Name", value: "lon" } },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "address" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "address" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "User" } },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<UpdateMyLocationMutation, UpdateMyLocationMutationVariables>;
export const CreateChatDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "createChat" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "text" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "createChat" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "text" },
                                value: { kind: "Variable", name: { kind: "Name", value: "text" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "Chat" } },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Chat" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<CreateChatMutation, CreateChatMutationVariables>;
export const SendChatMessageDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "sendChatMessage" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "text" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "sendChatMessage" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "chatId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "chatId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "text" },
                                value: { kind: "Variable", name: { kind: "Name", value: "text" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponse" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponse" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatResponseType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "text" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "suggestions" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponseSuggestion" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<SendChatMessageMutation, SendChatMessageMutationVariables>;
export const ChangeProductCountInListDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "changeProductCountInList" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "listProductId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "delta" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Int" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "changeProductCountInList" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "listProductId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "listProductId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "delta" },
                                value: { kind: "Variable", name: { kind: "Name", value: "delta" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<
    ChangeProductCountInListMutation,
    ChangeProductCountInListMutationVariables
>;
export const ChangeProductIsTakenDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "changeProductIsTaken" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "listProductId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "isTaken" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Boolean" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "changeProductIsTaken" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "listProductId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "listProductId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "isTaken" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "isTaken" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChangeProductIsTakenMutation, ChangeProductIsTakenMutationVariables>;
export const RemoveProductFromListDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "removeProductFromList" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "listProductId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "removeProductFromList" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "listProductId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "listProductId" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<RemoveProductFromListMutation, RemoveProductFromListMutationVariables>;
export const AddProductInListDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "addProductInList" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "productId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "addProductInList" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: {
                                    kind: "ObjectValue",
                                    fields: [
                                        {
                                            kind: "ObjectField",
                                            name: { kind: "Name", value: "chatId" },
                                            value: {
                                                kind: "Variable",
                                                name: { kind: "Name", value: "chatId" },
                                            },
                                        },
                                        {
                                            kind: "ObjectField",
                                            name: { kind: "Name", value: "productId" },
                                            value: {
                                                kind: "Variable",
                                                name: { kind: "Name", value: "productId" },
                                            },
                                        },
                                    ],
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<AddProductInListMutation, AddProductInListMutationVariables>;
export const ChangeProductIsLikedDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "changeProductIsLiked" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "productId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "isLiked" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Boolean" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "changeProductIsLiked" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "productId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "productId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "isLiked" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "isLiked" },
                                },
                            },
                        ],
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChangeProductIsLikedMutation, ChangeProductIsLikedMutationVariables>;
export const ChangeProductInListDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "changeProductInList" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "listProductId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "newProductId" } },
                    type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "newShopId" } },
                    type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "changeProductInList" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: {
                                    kind: "ObjectValue",
                                    fields: [
                                        {
                                            kind: "ObjectField",
                                            name: { kind: "Name", value: "listProductId" },
                                            value: {
                                                kind: "Variable",
                                                name: { kind: "Name", value: "listProductId" },
                                            },
                                        },
                                        {
                                            kind: "ObjectField",
                                            name: { kind: "Name", value: "newProductId" },
                                            value: {
                                                kind: "Variable",
                                                name: { kind: "Name", value: "newProductId" },
                                            },
                                        },
                                        {
                                            kind: "ObjectField",
                                            name: { kind: "Name", value: "newShopId" },
                                            value: {
                                                kind: "Variable",
                                                name: { kind: "Name", value: "newShopId" },
                                            },
                                        },
                                    ],
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChangeProductInListMutation, ChangeProductInListMutationVariables>;
export const LoginDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "login" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "data" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "LoginInput" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "login" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: { kind: "Variable", name: { kind: "Name", value: "data" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthResult" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "User" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "UserType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "email" } },
                    { kind: "Field", name: { kind: "Name", value: "createdAt" } },
                    { kind: "Field", name: { kind: "Name", value: "locationAddress" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLat" } },
                    { kind: "Field", name: { kind: "Name", value: "locationLon" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthResult" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "AuthResult" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "user" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "User" } },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "tokens" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthTokens" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const RefreshTokensDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "mutation",
            name: { kind: "Name", value: "refreshTokens" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "data" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "RefreshInput" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "refreshTokens" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "data" },
                                value: { kind: "Variable", name: { kind: "Name", value: "data" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "AuthTokens" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "AuthTokens" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "TokensType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "accessToken" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshToken" } },
                    { kind: "Field", name: { kind: "Name", value: "accessTokenExpire" } },
                    { kind: "Field", name: { kind: "Name", value: "refreshTokenExpire" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<RefreshTokensMutation, RefreshTokensMutationVariables>;
export const ChatsDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "chats" },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "chats" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "Chat" } },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Chat" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatsQuery, ChatsQueryVariables>;
export const ChatDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "chat" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "chat" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "chatId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "chatId" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                { kind: "FragmentSpread", name: { kind: "Name", value: "Chat" } },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Chat" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ChatQuery, ChatQueryVariables>;
export const GetChatMessagesDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "getChatMessages" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "limit" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Int" } },
                    },
                    defaultValue: { kind: "IntValue", value: "50" },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "skip" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Int" } },
                    },
                    defaultValue: { kind: "IntValue", value: "0" },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "getChatMessages" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "chatId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "chatId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "limit" },
                                value: { kind: "Variable", name: { kind: "Name", value: "limit" } },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "skip" },
                                value: { kind: "Variable", name: { kind: "Name", value: "skip" } },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatMessage" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatMessage" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatMessageType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "role" } },
                    { kind: "Field", name: { kind: "Name", value: "text" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "suggestions" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponseSuggestion" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<GetChatMessagesQuery, GetChatMessagesQueryVariables>;
export const ListByChatDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "listByChat" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "listByChat" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "chatId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "chatId" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShoppingList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ListProduct" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "isTaken" } },
                    { kind: "Field", name: { kind: "Name", value: "listId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "product" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShopList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ShopListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    { kind: "Field", name: { kind: "Name", value: "selectedCount" } },
                    { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                    { kind: "Field", name: { kind: "Name", value: "availableCount" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "items" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ShoppingList" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ListType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "chatId" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "total" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ListProduct" },
                                },
                            ],
                        },
                    },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "byShop" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ShopList" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<ListByChatQuery, ListByChatQueryVariables>;
export const NearestStoresByChatDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "nearestStoresByChat" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "chatId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "radiusM" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "Int" } },
                    },
                    defaultValue: { kind: "IntValue", value: "5000" },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "nearestStoresByChat" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "chatId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "chatId" },
                                },
                            },
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "radiusM" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "radiusM" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "Field",
                                    name: { kind: "Name", value: "chain" },
                                    selectionSet: {
                                        kind: "SelectionSet",
                                        selections: [
                                            { kind: "Field", name: { kind: "Name", value: "id" } },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "name" },
                                            },
                                        ],
                                    },
                                },
                                { kind: "Field", name: { kind: "Name", value: "distanceM" } },
                                {
                                    kind: "Field",
                                    name: { kind: "Name", value: "store" },
                                    selectionSet: {
                                        kind: "SelectionSet",
                                        selections: [
                                            { kind: "Field", name: { kind: "Name", value: "id" } },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "name" },
                                            },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "address" },
                                            },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "city" },
                                            },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "latitude" },
                                            },
                                            {
                                                kind: "Field",
                                                name: { kind: "Name", value: "longitude" },
                                            },
                                        ],
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<NearestStoresByChatQuery, NearestStoresByChatQueryVariables>;
export const SimilarProductsDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "query",
            name: { kind: "Name", value: "similarProducts" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "productId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "similarProducts" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "productId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "productId" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<SimilarProductsQuery, SimilarProductsQueryVariables>;
export const MessageReceivedDocument = {
    kind: "Document",
    definitions: [
        {
            kind: "OperationDefinition",
            operation: "subscription",
            name: { kind: "Name", value: "messageReceived" },
            variableDefinitions: [
                {
                    kind: "VariableDefinition",
                    variable: { kind: "Variable", name: { kind: "Name", value: "threadId" } },
                    type: {
                        kind: "NonNullType",
                        type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
                    },
                },
            ],
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "messageReceived" },
                        arguments: [
                            {
                                kind: "Argument",
                                name: { kind: "Name", value: "threadId" },
                                value: {
                                    kind: "Variable",
                                    name: { kind: "Name", value: "threadId" },
                                },
                            },
                        ],
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatMessage" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ProductShopItem" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ProductShopItemType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "shopId" } },
                    { kind: "Field", name: { kind: "Name", value: "shopName" } },
                    { kind: "Field", name: { kind: "Name", value: "productId" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "Product" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ProductType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "title" } },
                    { kind: "Field", name: { kind: "Name", value: "image" } },
                    { kind: "Field", name: { kind: "Name", value: "isLiked" } },
                    { kind: "Field", name: { kind: "Name", value: "isCheapest" } },
                    { kind: "Field", name: { kind: "Name", value: "count" } },
                    { kind: "Field", name: { kind: "Name", value: "unit" } },
                    { kind: "Field", name: { kind: "Name", value: "price" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "prices" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ProductShopItem" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatResponseSuggestion" },
            typeCondition: {
                kind: "NamedType",
                name: { kind: "Name", value: "ChatResponseSuggestionType" },
            },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "name" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "products" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "Product" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
        {
            kind: "FragmentDefinition",
            name: { kind: "Name", value: "ChatMessage" },
            typeCondition: { kind: "NamedType", name: { kind: "Name", value: "ChatMessageType" } },
            selectionSet: {
                kind: "SelectionSet",
                selections: [
                    { kind: "Field", name: { kind: "Name", value: "id" } },
                    { kind: "Field", name: { kind: "Name", value: "role" } },
                    { kind: "Field", name: { kind: "Name", value: "text" } },
                    {
                        kind: "Field",
                        name: { kind: "Name", value: "suggestions" },
                        selectionSet: {
                            kind: "SelectionSet",
                            selections: [
                                {
                                    kind: "FragmentSpread",
                                    name: { kind: "Name", value: "ChatResponseSuggestion" },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    ],
} as unknown as DocumentNode<MessageReceivedSubscription, MessageReceivedSubscriptionVariables>;
