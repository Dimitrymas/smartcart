"use client";

import { useQuery, useMutation } from "@apollo/client/react";
import { useState, useEffect, useCallback, useRef } from "react";
import {
    ListByChatDocument,
    ChangeProductCountInListDocument,
    ChangeProductIsTakenDocument,
    RemoveProductFromListDocument,
    ChangeProductInListDocument,
    type ShoppingListFragment,
    type ShopListFragment,
    type ListProductFragment,
} from "@/shared/api/graphql";
import { useListStore } from "@/shared/store/list-store";

export type ListViewMode = "all" | string; // "all" or shop id

interface UseShoppingListOptions {
    chatId: string | null;
}

interface UseShoppingListReturn {
    // Data
    list: ShoppingListFragment | null;
    shopLists: ShopListFragment[];
    totalItems: ListProductFragment[];
    itemsCount: number;
    loading: boolean;
    error: Error | null;

    // View mode (local state)
    viewMode: ListViewMode;
    setViewMode: (mode: ListViewMode) => void;

    // Mutations
    changeCount: (listProductId: string, delta: number) => Promise<void>;
    toggleTaken: (listProductId: string, currentIsTaken: boolean) => Promise<void>;
    removeProduct: (listProductId: string) => Promise<void>;
    changeShop: (listProductId: string, newShopId: string) => Promise<void>;

    // Helpers
    getDisplayedShopLists: () => ShopListFragment[];
    getDisplayedTotal: () => number;
    getUniqueShops: () => Array<{ shopId: string; name: string }>;
    getTotal: () => number;
    getUnavailableItems: (shopId: string) => ListProductFragment[];
}

const STORAGE_KEY_PREFIX = "shopping-view-mode-";

function getStoredViewMode(chatId: string | null): ListViewMode {
    if (typeof window === "undefined" || !chatId) return "all";
    try {
        return (localStorage.getItem(STORAGE_KEY_PREFIX + chatId) as ListViewMode) || "all";
    } catch {
        return "all";
    }
}

export function useShoppingList({ chatId }: UseShoppingListOptions): UseShoppingListReturn {
    const [viewMode, setViewModeState] = useState<ListViewMode>("all");
    const { syncFromServer, setCurrentChat } = useListStore();
    const lastSyncedDataRef = useRef<string | null>(null);

    // Load view mode from localStorage when chatId changes
    useEffect(() => {
        setViewModeState(getStoredViewMode(chatId));
    }, [chatId]);

    // Persist view mode to localStorage (per chatId)
    const setViewMode = useCallback(
        (mode: ListViewMode) => {
            setViewModeState(mode);
            if (!chatId) return;
            try {
                localStorage.setItem(STORAGE_KEY_PREFIX + chatId, mode);
            } catch {
                // Ignore storage errors
            }
        },
        [chatId]
    );

    // Query
    const { data, loading, error, refetch } = useQuery(ListByChatDocument, {
        variables: { chatId: chatId ?? "" },
        skip: !chatId,
        fetchPolicy: "cache-and-network",
    });

    // Mutations
    const [changeCountMutation] = useMutation(ChangeProductCountInListDocument);
    const [toggleTakenMutation] = useMutation(ChangeProductIsTakenDocument);
    const [removeProductMutation] = useMutation(RemoveProductFromListDocument);
    const [changeShopMutation] = useMutation(ChangeProductInListDocument);

    const list = data?.listByChat ?? null;
    const shopLists = list?.byShop ?? [];
    const totalItems = list?.total ?? [];
    const itemsCount = totalItems.reduce((sum, item) => sum + item.count, 0);

    // Set current chat ID in store
    useEffect(() => {
        if (chatId) {
            setCurrentChat(chatId);
        }
    }, [chatId, setCurrentChat]);

    // Sync list-store with server data when data changes
    useEffect(() => {
        if (!chatId || !data?.listByChat) return;

        // Create a simple hash of the data to avoid unnecessary syncs
        const items = data.listByChat.total ?? [];
        const dataHash = `${data.listByChat.chatId}-${items.length}-${items.map((i) => `${i.id}:${i.count}:${i.isTaken}`).join(",")}`;

        // Only sync if data has actually changed
        if (dataHash !== lastSyncedDataRef.current) {
            lastSyncedDataRef.current = dataHash;
            syncFromServer(data.listByChat, data.listByChat.byShop ?? []);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatId, data]);

    // Mutations handlers
    const changeCount = async (listProductId: string, delta: number) => {
        try {
            await changeCountMutation({
                variables: { listProductId, delta },
                refetchQueries: [
                    { query: ListByChatDocument, variables: { chatId: chatId ?? "" } },
                ],
            });
        } catch (e) {
            console.error("Failed to change count:", e);
            throw e;
        }
    };

    const toggleTaken = async (listProductId: string, currentIsTaken: boolean) => {
        try {
            await toggleTakenMutation({
                variables: { listProductId, isTaken: !currentIsTaken },
                refetchQueries: [
                    { query: ListByChatDocument, variables: { chatId: chatId ?? "" } },
                ],
            });
        } catch (e) {
            console.error("Failed to toggle taken:", e);
            throw e;
        }
    };

    const removeProduct = async (listProductId: string) => {
        try {
            await removeProductMutation({
                variables: { listProductId },
                refetchQueries: [
                    { query: ListByChatDocument, variables: { chatId: chatId ?? "" } },
                ],
            });
        } catch (e) {
            console.error("Failed to remove product:", e);
            throw e;
        }
    };

    const changeShop = async (listProductId: string, newShopId: string) => {
        try {
            await changeShopMutation({
                variables: { listProductId, newShopId },
                refetchQueries: [
                    { query: ListByChatDocument, variables: { chatId: chatId ?? "" } },
                ],
            });
        } catch (e) {
            console.error("Failed to change shop:", e);
            throw e;
        }
    };

    // Helpers
    const getDisplayedShopLists = (): ShopListFragment[] => {
        if (viewMode === "all") {
            return shopLists;
        }
        return shopLists.filter((sl) => sl.shopId === viewMode);
    };

    const getDisplayedTotal = (): number => {
        const displayed = getDisplayedShopLists();
        return displayed.reduce((sum, sl) => {
            return (
                sum +
                sl.items.reduce((itemSum, item) => {
                    // Find the price for this shop
                    const shopPrice = item.product.prices.find((p) => p.shopId === sl.shopId);
                    const price = shopPrice?.price ?? item.product.price;
                    return itemSum + price * item.count;
                }, 0)
            );
        }, 0);
    };

    const getUniqueShops = (): Array<{ shopId: string; name: string }> => {
        return shopLists.map((sl) => ({
            shopId: sl.shopId,
            name: sl.name,
        }));
    };

    const getTotal = (): number => {
        return totalItems.reduce((sum, item) => {
            return sum + item.product.price * item.count;
        }, 0);
    };

    const getUnavailableItems = (shopId: string): ListProductFragment[] => {
        const shopList = shopLists.find((sl) => sl.shopId === shopId);
        if (!shopList) return [];

        // Get product IDs that are available in this shop
        const availableProductIds = new Set(shopList.items.map((item) => item.productId));

        // Return items from total list that are NOT in this shop
        return totalItems.filter((item) => !availableProductIds.has(item.productId));
    };

    return {
        list,
        shopLists,
        totalItems,
        itemsCount,
        loading,
        error: error ?? null,
        viewMode,
        setViewMode,
        changeCount,
        toggleTaken,
        removeProduct,
        changeShop,
        getDisplayedShopLists,
        getDisplayedTotal,
        getUniqueShops,
        getTotal,
        getUnavailableItems,
    };
}
