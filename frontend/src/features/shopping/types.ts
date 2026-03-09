// ==========================================
// API Types (matching backend schema)
// ==========================================

// Shop/Store info
export interface ShopType {
    id: string;
    name: string;
    logo_url: string | null;
}

// Product price in a specific shop
export interface ProductPriceType {
    shop: ShopType;
    price: number;
    available: boolean;
}

// Product with prices in different shops
export interface ProductType {
    id: string;
    name: string;
    unit: string; // "kg", "g", "l", "ml", "kom" (piece)
    image_url: string | null;
    prices: ProductPriceType[];
    isLiked?: boolean;
}

// Product in a list (with selected shop and quantity)
export interface ListProductType {
    id: string;
    product: ProductType;
    selectedShop: ShopType;
    quantity: number;
    isTaken: boolean;
    available: boolean;
}

// Products grouped by shop in a list
export interface ShopListType {
    shop: ShopType;
    products: ListProductType[];
    totalPrice: number;
    totalProducts: number;
    availableProducts: number;
}

// List linked to a chat
export interface ListType {
    id: string;
    chatId: string;
    shopLists: ShopListType[];
    totalPrice: number;
    totalProducts: number;
}

// Chat
export interface ChatType {
    id: string;
    title: string;
    createdAt: Date;
    updatedAt: Date;
    lastMessage?: string;
    list?: {
        totalProducts: number;
        totalPrice: number;
    };
}

// Message in chat
export interface MessageType {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

// ==========================================
// AI Response Types
// ==========================================

// Product carousel component (shows products with min price)
export interface ProductCarouselComponent {
    type: "product_carousel";
    title: string;
    emoji: string;
    products: ProductType[];
}

// Cart/List summary component
export interface ListSummaryComponent {
    type: "list_summary";
    total: number;
    items_count: number;
}

export type AIComponent = ProductCarouselComponent | ListSummaryComponent;

// Actions
export interface ClearListAction {
    type: "clear_list";
    label: string;
}

export interface ContinueAction {
    type: "continue";
    label: string;
}

export type Action = ClearListAction | ContinueAction;

// AI Response
export interface AIResponse {
    text: string;
    disclaimer?: string;
    components?: AIComponent[];
    actions?: Action[];
}

// ==========================================
// Helper types
// ==========================================

// View mode for cart/list screen
export type ListViewMode = "all" | string; // "all" or shop id

// For backwards compatibility with existing cart store
export interface CartItem {
    id: string;
    product: ProductType;
    selectedShop: ShopType;
    quantity: number;
    isTaken: boolean;
}

// Legacy Product type (for migration)
export interface LegacyProduct {
    id: string;
    name: string;
    price: number;
    store_name: string;
    store_sku_id: string;
    image_url: string | null;
}
