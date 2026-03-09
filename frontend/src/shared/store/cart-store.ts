/**
 * @deprecated Use list-store.ts instead. This file is kept for backwards compatibility.
 */
import type { ProductType, CartItem, ShopType } from "@/features/shopping/types";
import { getCheapestShop, getMinPrice } from "@/features/shopping/utils";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartStoreState {
    items: CartItem[];

    // Actions
    addToCart: (product: ProductType, shop?: ShopType) => void;
    removeFromCart: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;

    // Getters
    getQuantity: (productId: string) => number;
    getTotal: () => number;
    getItemsCount: () => number;
    getGroupedByStore: () => Record<string, CartItem[]>;
}

const localStorage = typeof window !== "undefined" ? window.localStorage : undefined;

// Synchronous initialization from localStorage
const persistedState = (() => {
    try {
        return JSON.parse(localStorage?.getItem("cart-storage") || "{}").state || {};
    } catch {
        return {};
    }
})();

/**
 * @deprecated Use useListStore from list-store.ts instead.
 */
export const useCartStore = create<CartStoreState>()(
    persist(
        (set, get) => ({
            items: persistedState.items || [],

            addToCart: (product: ProductType, shop?: ShopType) => {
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

                    const selectedShop = shop || getCheapestShop(product);
                    if (!selectedShop) return state;

                    return {
                        items: [
                            ...state.items,
                            {
                                id: `cart-${product.id}-${Date.now()}`,
                                product,
                                selectedShop,
                                quantity: 1,
                                isTaken: false,
                            },
                        ],
                    };
                });
            },

            removeFromCart: (productId: string) => {
                set((state) => ({
                    items: state.items.filter((item) => item.product.id !== productId),
                }));
            },

            updateQuantity: (productId: string, quantity: number) => {
                if (quantity <= 0) {
                    get().removeFromCart(productId);
                    return;
                }

                set((state) => ({
                    items: state.items.map((item) =>
                        item.product.id === productId ? { ...item, quantity } : item
                    ),
                }));
            },

            clearCart: () => {
                set({ items: [] });
            },

            getQuantity: (productId: string) => {
                const item = get().items.find((item) => item.product.id === productId);
                return item?.quantity || 0;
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

            getGroupedByStore: () => {
                return get().items.reduce(
                    (groups, item) => {
                        const storeName = item.selectedShop.name;
                        if (!groups[storeName]) {
                            groups[storeName] = [];
                        }
                        groups[storeName].push(item);
                        return groups;
                    },
                    {} as Record<string, CartItem[]>
                );
            },
        }),
        {
            name: "cart-storage",
            storage: createJSONStorage(() => localStorage as Storage),
        }
    )
);
