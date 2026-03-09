import type {
    ProductType,
    ShopType,
    ListProductType,
    ShopListType,
    ListViewMode,
} from "@/features/shopping/types";
import type { ShoppingListFragment, ShopListFragment } from "@/shared/api/graphql";
import { getCheapestShop, getMinPrice } from "@/features/shopping/utils";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface ListStoreState {
    // Current chat id (list is linked to chat)
    currentChatId: string | null;

    // Products in list
    items: ListProductType[];

    // View mode per chat (persisted)
    viewModes: Record<string, ListViewMode>;

    // Mapping productId -> listProductId (server ID)
    listProductIds: Record<string, string>;

    // Actions
    setCurrentChat: (chatId: string | null) => void;
    addToList: (product: ProductType, shop?: ShopType) => void;
    removeFromList: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    toggleTaken: (productId: string) => void;
    changeShop: (productId: string, newShop: ShopType) => void;
    clearList: () => void;
    setViewMode: (chatId: string, mode: ListViewMode) => void;
    setListProductId: (productId: string, listProductId: string) => void;
    syncFromServer: (list: ShoppingListFragment | null, shopLists: ShopListFragment[]) => void;

    // Getters
    getQuantity: (productId: string) => number;
    isInList: (productId: string) => boolean;
    getTotal: () => number;
    getItemsCount: () => number;
    getGroupedByShop: () => ShopListType[];
    getUniqueShops: () => ShopType[];
    getViewMode: (chatId: string) => ListViewMode;
    getItemsForShop: (shopId: string) => ListProductType[];
    getShopTotal: (shopId: string) => number;
    getListProductId: (productId: string) => string | null;
}

const localStorage = typeof window !== "undefined" ? window.localStorage : undefined;

// Synchronous initialization from localStorage
const persistedState = (() => {
    try {
        return JSON.parse(localStorage?.getItem("list-storage") || "{}").state || {};
    } catch {
        return {};
    }
})();

export const useListStore = create<ListStoreState>()(
    persist(
        (set, get) => ({
            currentChatId: persistedState.currentChatId || null,
            items: persistedState.items || [],
            viewModes: persistedState.viewModes || {},
            listProductIds: persistedState.listProductIds || {},

            setCurrentChat: (chatId: string | null) => {
                set({ currentChatId: chatId });
            },

            addToList: (product: ProductType, shop?: ShopType) => {
                set((state) => {
                    const existingItem = state.items.find((item) => item.product.id === product.id);

                    if (existingItem) {
                        return {
                            items: state.items.map((item) =>
                                item.product.id === product.id
                                    ? { ...item, quantity: item.quantity + 1 }
                                    : item
                            ),
                        };
                    }

                    // Use provided shop or find cheapest
                    const selectedShop = shop || getCheapestShop(product);
                    if (!selectedShop) return state; // No available shop

                    const priceInfo = product.prices.find((p) => p.shop.id === selectedShop.id);

                    return {
                        items: [
                            ...state.items,
                            {
                                id: `list-${product.id}-${Date.now()}`,
                                product,
                                selectedShop,
                                quantity: 1,
                                isTaken: false,
                                available: priceInfo?.available ?? true,
                            },
                        ],
                    };
                });
            },

            removeFromList: (productId: string) => {
                set((state) => ({
                    items: state.items.filter((item) => item.product.id !== productId),
                }));
            },

            updateQuantity: (productId: string, quantity: number) => {
                if (quantity <= 0) {
                    get().removeFromList(productId);
                    return;
                }

                set((state) => ({
                    items: state.items.map((item) =>
                        item.product.id === productId ? { ...item, quantity } : item
                    ),
                }));
            },

            toggleTaken: (productId: string) => {
                set((state) => ({
                    items: state.items.map((item) =>
                        item.product.id === productId ? { ...item, isTaken: !item.isTaken } : item
                    ),
                }));
            },

            changeShop: (productId: string, newShop: ShopType) => {
                set((state) => ({
                    items: state.items.map((item) => {
                        if (item.product.id !== productId) return item;

                        const priceInfo = item.product.prices.find((p) => p.shop.id === newShop.id);

                        return {
                            ...item,
                            selectedShop: newShop,
                            available: priceInfo?.available ?? false,
                        };
                    }),
                }));
            },

            clearList: () => {
                set({ items: [] });
            },

            setViewMode: (chatId: string, mode: ListViewMode) => {
                set((state) => ({
                    viewModes: {
                        ...state.viewModes,
                        [chatId]: mode,
                    },
                }));
            },

            setListProductId: (productId: string, listProductId: string) => {
                set((state) => ({
                    listProductIds: {
                        ...state.listProductIds,
                        [productId]: listProductId,
                    },
                }));
            },

            syncFromServer: (list: ShoppingListFragment | null, shopLists: ShopListFragment[]) => {
                if (!list) {
                    set({ items: [], listProductIds: {} });
                    return;
                }

                const newItems: ListProductType[] = [];
                const newListProductIds: Record<string, string> = {};

                // Create a map of shopId -> shopName for quick lookup
                const shopNameMap = new Map<string, string>();
                shopLists.forEach((sl) => {
                    shopNameMap.set(sl.shopId, sl.name);
                });

                // Process all items from total list
                list.total.forEach((item) => {
                    const { product, count, isTaken, shopId, productId, id: listProductId } = item;

                    // Convert GraphQL ProductFragment to local ProductType
                    const localProduct: ProductType = {
                        id: product.id,
                        name: product.title,
                        unit: product.unit ?? "kom",
                        image_url: product.image ?? null,
                        prices: product.prices.map((p) => ({
                            shop: {
                                id: p.shopId,
                                name: p.shopName ?? shopNameMap.get(p.shopId) ?? "",
                                logo_url: null,
                            },
                            price: p.price,
                            available: true,
                        })),
                        isLiked: product.isLiked ?? false,
                    };

                    // Create selectedShop from the item's shopId
                    const selectedShop: ShopType = {
                        id: shopId,
                        name: shopNameMap.get(shopId) ?? "",
                        logo_url: null,
                    };

                    // Add to items
                    newItems.push({
                        id: listProductId,
                        product: localProduct,
                        selectedShop,
                        quantity: count,
                        isTaken,
                        available: true,
                    });

                    // Map productId to listProductId
                    newListProductIds[productId] = listProductId;
                });

                set({ items: newItems, listProductIds: newListProductIds });
            },

            getQuantity: (productId: string) => {
                const item = get().items.find((item) => item.product.id === productId);
                return item?.quantity || 0;
            },

            isInList: (productId: string) => {
                return get().items.some((item) => item.product.id === productId);
            },

            getTotal: () => {
                return get().items.reduce((total, item) => {
                    const priceInfo = item.product.prices.find(
                        (p) => p.shop.id === item.selectedShop.id
                    );
                    const price = priceInfo?.price || getMinPrice(item.product);
                    return total + price * item.quantity;
                }, 0);
            },

            getItemsCount: () => {
                return get().items.reduce((count, item) => count + item.quantity, 0);
            },

            getGroupedByShop: (): ShopListType[] => {
                const items = get().items;
                const shopMap = new Map<string, ListProductType[]>();

                // Group items by shop
                items.forEach((item) => {
                    const shopId = item.selectedShop.id;
                    if (!shopMap.has(shopId)) {
                        shopMap.set(shopId, []);
                    }
                    shopMap.get(shopId)!.push(item);
                });

                // Convert to ShopListType array
                const result: ShopListType[] = [];
                shopMap.forEach((products, shopId) => {
                    const shop = products[0].selectedShop;
                    const totalPrice = products.reduce((sum, item) => {
                        const priceInfo = item.product.prices.find((p) => p.shop.id === shopId);
                        const price = priceInfo?.price || getMinPrice(item.product);
                        return sum + price * item.quantity;
                    }, 0);

                    const availableProducts = products.filter((p) => p.available).length;

                    result.push({
                        shop,
                        products,
                        totalPrice,
                        totalProducts: products.length,
                        availableProducts,
                    });
                });

                return result;
            },

            getUniqueShops: (): ShopType[] => {
                const items = get().items;
                const shopMap = new Map<string, ShopType>();

                items.forEach((item) => {
                    if (!shopMap.has(item.selectedShop.id)) {
                        shopMap.set(item.selectedShop.id, item.selectedShop);
                    }
                });

                return Array.from(shopMap.values());
            },

            getViewMode: (chatId: string): ListViewMode => {
                return get().viewModes[chatId] || "all";
            },

            getItemsForShop: (shopId: string): ListProductType[] => {
                return get().items.filter((item) => item.selectedShop.id === shopId);
            },

            getShopTotal: (shopId: string): number => {
                return get()
                    .items.filter((item) => item.selectedShop.id === shopId)
                    .reduce((sum, item) => {
                        const priceInfo = item.product.prices.find((p) => p.shop.id === shopId);
                        const price = priceInfo?.price || getMinPrice(item.product);
                        return sum + price * item.quantity;
                    }, 0);
            },

            getListProductId: (productId: string): string | null => {
                return get().listProductIds[productId] || null;
            },
        }),
        {
            name: "list-storage",
            storage: createJSONStorage(() => localStorage as Storage),
        }
    )
);
