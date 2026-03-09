"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useLazyQuery } from "@apollo/client/react";
import { useShoppingList } from "../hooks";
import { useListStore } from "@/shared/store/list-store";
import { useUserStore } from "@/shared/store/user-store";
import { CartStoreGroup } from "../ui/CartStoreGroup";
import { CartItemRow } from "../ui/CartItemRow";
import { ShoppingHeader } from "../ui/ShoppingHeader";
import { StoreIcon } from "../ui/StoreIcon";
import { UnavailableProductsDialog } from "../ui/UnavailableProductsDialog";
import { MoveProductDialog } from "../ui/MoveProductDialog";
import { DeleteConfirmDialog } from "../ui/DeleteConfirmDialog";
import { ReplacementSheet } from "../ui/ReplacementSheet";
import { ROUTES } from "@/shared/constants/routes";
import {
    ShoppingCartIcon,
    PencilIcon,
    ShoppingBasketIcon,
    CheckIcon,
    GripVerticalIcon,
    MapPinIcon,
} from "lucide-react";
import { Empty, EmptyTitle, EmptyDescription } from "@/shared/components/ui/empty";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cx";
import {
    NearestStoresByChatDocument,
    type ListProductFragment,
    type ShopListFragment,
} from "@/shared/api/graphql";

interface CartContainerProps {
    chatId?: string | null;
}

export function CartContainer({ chatId: propChatId }: CartContainerProps) {
    const { t } = useTranslation("shopping");
    const router = useRouter();

    // Get current chat ID from prop or fallback to store
    const { currentChatId: storeChatId } = useListStore();
    const { user } = useUserStore();
    const currentChatId = propChatId ?? storeChatId;

    // Use the API hook
    const {
        list,
        shopLists,
        itemsCount,
        loading,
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
    } = useShoppingList({ chatId: currentChatId });

    // Nearest stores query for building route
    const [fetchNearestStores, { loading: routeLoading }] = useLazyQuery(
        NearestStoresByChatDocument
    );

    const uniqueShops = getUniqueShops();
    const total = getTotal();
    const displayedShopLists = getDisplayedShopLists();
    const displayedTotal = getDisplayedTotal();

    // Manual editing mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<ListProductFragment | null>(null);
    const [selectedFromShop, setSelectedFromShop] = useState<ShopListFragment | null>(null);

    // Dialog states
    const [unavailableDialog, setUnavailableDialog] = useState<{
        isOpen: boolean;
        storeName: string;
        storeId: string;
        unavailableCount: number;
    }>({ isOpen: false, storeName: "", storeId: "", unavailableCount: 0 });

    const [moveDialog, setMoveDialog] = useState<{
        isOpen: boolean;
        product: ListProductFragment | null;
        fromShop: ShopListFragment | null;
        toShop: ShopListFragment | null;
    }>({ isOpen: false, product: null, fromShop: null, toShop: null });

    const [deleteDialog, setDeleteDialog] = useState<{
        isOpen: boolean;
        product: ListProductFragment | null;
    }>({ isOpen: false, product: null });

    // Replacement sheet state
    const [replacementSheet, setReplacementSheet] = useState<{
        isOpen: boolean;
        listProductId: string | null;
        productId: string | null;
        productName: string;
    }>({ isOpen: false, listProductId: null, productId: null, productName: "" });

    // Don't show tabs if only 1 shop
    const showTabs = uniqueShops.length > 1;
    const isSingleShopView = viewMode !== "all";

    // Handle tab change with unavailable products warning
    const handleTabChange = useCallback(
        (mode: string) => {
            if (mode === "all") {
                setViewMode(mode);
                return;
            }

            // Check if this store has unavailable products
            const shopList = shopLists.find((sl) => sl.shopId === mode);
            if (shopList) {
                const unavailableCount = itemsCount - shopList.availableCount;
                if (unavailableCount > 0) {
                    // Show warning dialog
                    setUnavailableDialog({
                        isOpen: true,
                        storeName: shopList.name,
                        storeId: mode,
                        unavailableCount,
                    });
                    return;
                }
            }

            setViewMode(mode);
        },
        [shopLists, itemsCount, setViewMode]
    );

    const handleConfirmUnavailable = useCallback(() => {
        setViewMode(unavailableDialog.storeId);
        setUnavailableDialog({ isOpen: false, storeName: "", storeId: "", unavailableCount: 0 });
    }, [unavailableDialog.storeId, setViewMode]);

    const handleCloseUnavailableDialog = useCallback(() => {
        setUnavailableDialog({ isOpen: false, storeName: "", storeId: "", unavailableCount: 0 });
    }, []);

    // Manual editing mode handlers
    const handleEnterEditMode = useCallback(() => {
        setIsEditMode(true);
        setViewMode("all"); // Always show all shops in edit mode
    }, [setViewMode]);

    const handleExitEditMode = useCallback(() => {
        setIsEditMode(false);
        setSelectedProduct(null);
        setSelectedFromShop(null);
    }, []);

    const handleProductSelectForMove = useCallback(
        (product: ListProductFragment, fromShop: ShopListFragment) => {
            if (!isEditMode) return;
            setSelectedProduct(product);
            setSelectedFromShop(fromShop);
        },
        [isEditMode]
    );

    // Drag start handler - same as click select
    const handleDragStart = useCallback(
        (product: ListProductFragment, fromShop: ShopListFragment) => {
            if (!isEditMode) return;
            setSelectedProduct(product);
            setSelectedFromShop(fromShop);
        },
        [isEditMode]
    );

    // Drop handler - open move dialog
    const handleDrop = useCallback(
        (toShop: ShopListFragment) => {
            if (!selectedProduct || !selectedFromShop) return;
            if (selectedFromShop.shopId === toShop.shopId) {
                // Dropped on same shop, just reset selection
                setSelectedProduct(null);
                setSelectedFromShop(null);
                return;
            }

            setMoveDialog({
                isOpen: true,
                product: selectedProduct,
                fromShop: selectedFromShop,
                toShop,
            });
        },
        [selectedProduct, selectedFromShop]
    );

    const handleShopSelectForMove = useCallback(
        (toShop: ShopListFragment) => {
            if (!selectedProduct || !selectedFromShop || selectedFromShop.shopId === toShop.shopId)
                return;

            setMoveDialog({
                isOpen: true,
                product: selectedProduct,
                fromShop: selectedFromShop,
                toShop,
            });
        },
        [selectedProduct, selectedFromShop]
    );

    const handleConfirmMove = useCallback(async () => {
        if (!moveDialog.product || !moveDialog.toShop) return;

        try {
            await changeShop(moveDialog.product.id, moveDialog.toShop.shopId);
        } catch {
            // Error already logged in hook
        }

        setMoveDialog({ isOpen: false, product: null, fromShop: null, toShop: null });
        setSelectedProduct(null);
        setSelectedFromShop(null);
    }, [moveDialog, changeShop]);

    const handleCloseMoveDialog = useCallback(() => {
        setMoveDialog({ isOpen: false, product: null, fromShop: null, toShop: null });
        setSelectedProduct(null);
        setSelectedFromShop(null);
    }, []);

    // Delete product handlers
    const handleDeleteClick = useCallback((product: ListProductFragment) => {
        setDeleteDialog({ isOpen: true, product });
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!deleteDialog.product) return;

        try {
            await removeProduct(deleteDialog.product.id);
        } catch {
            // Error already logged in hook
        }
        setDeleteDialog({ isOpen: false, product: null });
    }, [deleteDialog.product, removeProduct]);

    const handleCloseDeleteDialog = useCallback(() => {
        setDeleteDialog({ isOpen: false, product: null });
    }, []);

    // Replacement sheet handlers
    const handleReplaceClick = useCallback((product: ListProductFragment) => {
        setReplacementSheet({
            isOpen: true,
            listProductId: product.id,
            productId: product.productId,
            productName: product.product.title,
        });
    }, []);

    const handleCloseReplacementSheet = useCallback(() => {
        setReplacementSheet({
            isOpen: false,
            listProductId: null,
            productId: null,
            productName: "",
        });
    }, []);

    const handleChangeCount = async (listProductId: string, delta: number) => {
        try {
            await changeCount(listProductId, delta);
        } catch {
            // Error already logged in hook
        }
    };

    const handleToggleTaken = async (listProductId: string, currentIsTaken: boolean) => {
        try {
            await toggleTaken(listProductId, currentIsTaken);
        } catch {
            // Error already logged in hook
        }
    };

    // Build route to nearest stores
    const handleBuildRoute = useCallback(async () => {
        if (!currentChatId) return;

        try {
            const { data } = await fetchNearestStores({
                variables: { chatId: currentChatId, radiusM: 20000 },
            });

            if (data?.nearestStoresByChat && data.nearestStoresByChat.length > 0) {
                // Get chain IDs from cart
                const cartChainIds = new Set(uniqueShops.map((s) => s.shopId));

                // Group by chain and pick nearest store from each chain (only chains in cart)
                const storesByChain = new Map<string, (typeof data.nearestStoresByChat)[0]>();
                for (const store of data.nearestStoresByChat) {
                    if (!store.store.latitude || !store.store.longitude) continue;
                    // Only include chains that are in the cart
                    if (!cartChainIds.has(store.chain.id)) continue;
                    // Keep first (nearest) store for each chain
                    if (!storesByChain.has(store.chain.id)) {
                        storesByChain.set(store.chain.id, store);
                    }
                }
                const stores = Array.from(storesByChain.values()).slice(0, 9);

                if (stores.length === 0) return;

                // Get origin point: first try saved location, then browser geolocation
                let originPoint = "";
                if (user?.locationLat && user?.locationLon) {
                    originPoint = `${user.locationLat},${user.locationLon}/`;
                } else {
                    try {
                        const position = await new Promise<GeolocationPosition>(
                            (resolve, reject) => {
                                navigator.geolocation.getCurrentPosition(resolve, reject, {
                                    timeout: 5000,
                                    maximumAge: 60000,
                                });
                            }
                        );
                        originPoint = `${position.coords.latitude},${position.coords.longitude}/`;
                    } catch {
                        // Geolocation failed, proceed without origin
                    }
                }

                // Create waypoints string for Google Maps
                const waypoints = stores
                    .map((s) => `${s.store.latitude},${s.store.longitude}`)
                    .join("/");

                // Open Google Maps with directions
                const mapsUrl = `https://www.google.com/maps/dir/${originPoint}${waypoints}`;
                window.open(mapsUrl, "_blank");
            }
        } catch (err) {
            console.error("Failed to build route:", err);
        }
    }, [currentChatId, fetchNearestStores, user, uniqueShops]);

    // Check if viewing single store and has unavailable items (for replacement section)
    const selectedShopList =
        viewMode !== "all" ? shopLists.find((sl) => sl.shopId === viewMode) : null;
    const unavailableItems = viewMode !== "all" ? getUnavailableItems(viewMode) : [];
    const hasReplacements = unavailableItems.length > 0;

    // Show loading spinner only on initial load (when no data yet)
    // Once data is received (even if empty), don't show loading
    if (loading && list === null) {
        return (
            <div className="flex flex-col h-full bg-gray-50 items-center justify-center max-w-md mx-auto">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-gray-50 max-w-md mx-auto">
            {/* Header */}
            <ShoppingHeader showBack showBookmark />

            {shopLists.length === 0 ? (
                <div className="flex-1 flex items-center justify-center p-4">
                    <Empty>
                        <ShoppingCartIcon className="h-12 w-12 text-muted-foreground" />
                        <EmptyTitle>{t("emptyCart")}</EmptyTitle>
                        <EmptyDescription>{t("addProducts")}</EmptyDescription>
                        <Button className="mt-4" onClick={() => router.push(ROUTES.SHOPPING)}>
                            {t("startShopping")}
                        </Button>
                    </Empty>
                </div>
            ) : (
                <>
                    {/* Title */}
                    <div className="px-4 py-2">
                        <h1 className="text-[24px] font-semibold text-shopping-text">
                            {t("productsList")}
                        </h1>
                    </div>

                    {/* Store tabs - only show if more than 1 shop */}
                    {showTabs && (
                        <div className="flex gap-2 px-4 pb-4 overflow-x-auto scrollbar-hide">
                            {/* All shop tab */}
                            <button
                                onClick={() => handleTabChange("all")}
                                className={cn(
                                    "relative flex-shrink-0 h-[66px] px-4 rounded-2xl flex flex-col items-center justify-center",
                                    viewMode === "all"
                                        ? "border-2 border-brand-600"
                                        : "border border-gray-200"
                                )}
                            >
                                <span
                                    className={cn(
                                        "text-[16px] font-semibold",
                                        viewMode === "all" ? "text-brand-600" : "text-shopping-text"
                                    )}
                                >
                                    {t("allShops")}
                                </span>
                                {viewMode === "all" && (
                                    <span className="absolute -bottom-2 right-0 translate-x-2 -rotate-[9deg] bg-[#ebff71] text-[12px] font-normal text-[#4f5152] px-3 py-1 rounded-full">
                                        {t("cheapest")}
                                    </span>
                                )}
                            </button>

                            {/* Store tabs */}
                            {shopLists.map((shopList) => {
                                const shopTotal = shopList.items.reduce((sum, item) => {
                                    const shopPrice = item.product.prices.find(
                                        (p) => p.shopId === shopList.shopId
                                    );
                                    return (
                                        sum + (shopPrice?.price ?? item.product.price) * item.count
                                    );
                                }, 0);

                                return (
                                    <button
                                        key={shopList.shopId}
                                        onClick={() => handleTabChange(shopList.shopId)}
                                        className={cn(
                                            "flex-shrink-0 h-[66px] px-2 rounded-2xl flex items-center gap-2",
                                            viewMode === shopList.shopId
                                                ? "border-2 border-brand-600"
                                                : "border border-gray-200"
                                        )}
                                    >
                                        {/* Store logo */}
                                        <div className="w-[50px] h-[50px] rounded-2xl overflow-hidden border border-white">
                                            <StoreIcon
                                                storeName={shopList.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex flex-col items-start">
                                            <div className="flex items-center gap-1">
                                                <ShoppingBasketIcon className="w-4 h-4 text-shopping-text" />
                                                <span className="text-[14px] font-medium text-shopping-text">
                                                    {shopList.availableCount} {t("outOf")}{" "}
                                                    {itemsCount}
                                                </span>
                                            </div>
                                            <span className="text-[14px] font-medium text-shopping-text">
                                                {Math.round(shopTotal)} RSD
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Store groups */}
                    <div className="flex-1 overflow-y-auto px-4 space-y-4 pb-4">
                        {displayedShopLists.map((shopList) => (
                            <CartStoreGroup
                                key={shopList.shopId}
                                shopList={shopList}
                                showHeader={viewMode === "all" || uniqueShops.length === 1}
                                showTotal={viewMode === "all" || uniqueShops.length === 1}
                                isEditMode={isEditMode}
                                selectedProductId={selectedProduct?.id}
                                onChangeCount={handleChangeCount}
                                onToggleTaken={handleToggleTaken}
                                onProductSelect={handleProductSelectForMove}
                                onShopSelect={handleShopSelectForMove}
                                onDragStart={handleDragStart}
                                onDrop={handleDrop}
                            />
                        ))}

                        {/* Replacement section for single store view */}
                        {isSingleShopView && hasReplacements && (
                            <div className="bg-white rounded-2xl p-3">
                                <p className="text-[12px] text-shopping-text-muted mb-3">
                                    {t("replacementDescription")}
                                </p>
                                {/* Unavailable items that need replacement */}
                                <div className="divide-y divide-gray-100">
                                    {unavailableItems.map((item) => (
                                        <CartItemRow
                                            key={item.id}
                                            item={item}
                                            shopId={viewMode}
                                            isReplacement={true}
                                            onReplace={() => handleReplaceClick(item)}
                                            onDelete={() => handleDeleteClick(item)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Single store view - total price shown in content area */}
                        {isSingleShopView && (
                            <div className="text-right py-2">
                                <span className="text-[24px] font-semibold text-shopping-text-muted">
                                    {Math.round(displayedTotal)} RSD
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Edit mode hint */}
                    {isEditMode && (
                        <div className="px-4 py-2 bg-brand-50 border-b border-brand-100">
                            <p className="text-sm text-brand-700 text-center">
                                {t("editModeHint")}
                            </p>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="p-4 pt-2 space-y-3 bg-gray-50">
                        {/* Summary row - only in "all" view and not in edit mode */}
                        {viewMode === "all" && !isEditMode && (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <ShoppingBasketIcon className="w-6 h-6 text-shopping-text" />
                                    <span className="text-[24px] font-semibold text-shopping-text">
                                        {itemsCount}
                                    </span>
                                </div>
                                <span className="text-[24px] font-semibold text-shopping-text">
                                    {Math.round(displayedTotal)} RSD
                                </span>
                            </div>
                        )}

                        {/* Manual editing button or Exit edit mode button */}
                        {viewMode === "all" &&
                            (isEditMode ? (
                                <button
                                    onClick={handleExitEditMode}
                                    className="w-full h-11 flex items-center justify-center gap-2 bg-brand-600 rounded-full text-white"
                                >
                                    <CheckIcon className="w-4 h-4" />
                                    <span className="text-[14px] font-medium">
                                        {t("exitEditMode")}
                                    </span>
                                </button>
                            ) : (
                                <button
                                    onClick={handleEnterEditMode}
                                    className="w-full h-11 flex items-center justify-center gap-2 border border-gray-200 rounded-full bg-white"
                                >
                                    <PencilIcon className="w-4 h-4 text-shopping-text" />
                                    <span className="text-[14px] font-medium text-shopping-text">
                                        {t("manualEditing")}
                                    </span>
                                </button>
                            ))}

                        {/* Build route button - only when not in edit mode */}
                        {!isEditMode && (
                            <button
                                onClick={handleBuildRoute}
                                disabled={routeLoading}
                                className="w-full h-11 bg-brand-600 text-white rounded-full text-[14px] font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {routeLoading ? (
                                    <Spinner className="w-5 h-5" />
                                ) : (
                                    <>
                                        <MapPinIcon className="w-4 h-4" />
                                        {t("buildRoute")}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </>
            )}

            {/* Unavailable products warning dialog */}
            <UnavailableProductsDialog
                isOpen={unavailableDialog.isOpen}
                onClose={handleCloseUnavailableDialog}
                onConfirm={handleConfirmUnavailable}
                storeName={unavailableDialog.storeName}
                unavailableCount={unavailableDialog.unavailableCount}
            />

            {/* Move product confirmation dialog */}
            {moveDialog.product && moveDialog.fromShop && moveDialog.toShop && (
                <MoveProductDialog
                    isOpen={moveDialog.isOpen}
                    onClose={handleCloseMoveDialog}
                    onConfirm={handleConfirmMove}
                    productName={moveDialog.product.product.title}
                    fromStoreName={moveDialog.fromShop.name}
                    toStoreName={moveDialog.toShop.name}
                    oldPrice={
                        moveDialog.product.product.prices.find(
                            (p) => p.shopId === moveDialog.fromShop!.shopId
                        )?.price ?? moveDialog.product.product.price
                    }
                    newPrice={
                        moveDialog.product.product.prices.find(
                            (p) => p.shopId === moveDialog.toShop!.shopId
                        )?.price ?? null
                    }
                />
            )}

            {/* Delete product confirmation dialog */}
            {deleteDialog.product && (
                <DeleteConfirmDialog
                    isOpen={deleteDialog.isOpen}
                    onClose={handleCloseDeleteDialog}
                    onConfirm={handleConfirmDelete}
                    productName={deleteDialog.product.product.title}
                />
            )}

            {/* Replacement sheet */}
            <ReplacementSheet
                isOpen={replacementSheet.isOpen}
                onClose={handleCloseReplacementSheet}
                chatId={currentChatId}
                listProductId={replacementSheet.listProductId}
                productId={replacementSheet.productId}
                productName={replacementSheet.productName}
                shopId={viewMode !== "all" ? viewMode : null}
                storeName={selectedShopList?.name}
            />
        </div>
    );
}
