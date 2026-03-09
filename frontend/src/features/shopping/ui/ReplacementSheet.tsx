"use client";

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@apollo/client/react";
import { XIcon, CheckIcon } from "lucide-react";
import {
    SimilarProductsDocument,
    ChangeProductInListDocument,
    ListByChatDocument,
} from "@/shared/api/graphql";
import { Spinner } from "@/shared/components/ui/spinner";
import { StoreIcon } from "./StoreIcon";
import { mapGraphQLProductToLocal } from "../utils";
import { cn } from "@/shared/utils/cx";
import type { ProductType } from "../types";

interface ReplacementSheetProps {
    isOpen: boolean;
    onClose: () => void;
    chatId: string | null;
    listProductId: string | null;
    productId: string | null;
    productName?: string;
    shopId: string | null; // Selected shop to filter by
    storeName?: string;
}

export function ReplacementSheet({
    isOpen,
    onClose,
    chatId,
    listProductId,
    productId,
    productName,
    shopId,
    storeName,
}: ReplacementSheetProps) {
    const { t } = useTranslation("shopping");
    const [isReplacing, setIsReplacing] = useState(false);

    // Fetch similar products when sheet opens
    const { data, loading } = useQuery(SimilarProductsDocument, {
        variables: { productId: productId ?? "" },
        skip: !isOpen || !productId,
    });

    // Mutation for replacing product
    const [changeProductMutation] = useMutation(ChangeProductInListDocument);

    // Map GraphQL products to local type and filter by selected shop
    const allReplacements = useMemo(() => {
        return (data?.similarProducts ?? []).map(mapGraphQLProductToLocal);
    }, [data?.similarProducts]);

    // Filter by selected shop if shopId is provided
    const replacements = useMemo(() => {
        if (!shopId) return allReplacements;
        return allReplacements.filter((product) =>
            product.prices.some((p) => p.shop.id === shopId)
        );
    }, [allReplacements, shopId]);

    // Handle product selection for replacement
    const handleSelectProduct = async (newProduct: ProductType) => {
        if (!listProductId || isReplacing) return;

        setIsReplacing(true);
        try {
            await changeProductMutation({
                variables: {
                    listProductId,
                    newProductId: newProduct.id,
                    newShopId: shopId,
                },
                refetchQueries: chatId
                    ? [{ query: ListByChatDocument, variables: { chatId } }]
                    : [],
            });
            onClose();
        } catch (error) {
            console.error("Failed to replace product:", error);
        } finally {
            setIsReplacing(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />

            {/* Sheet */}
            <div
                className={cn(
                    "absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px] max-h-[85vh] flex flex-col",
                    "animate-in slide-in-from-bottom duration-300"
                )}
            >
                {/* Handle */}
                <div className="flex justify-center pt-3 pb-2">
                    <div className="w-10 h-1 bg-gray-300 rounded-full" />
                </div>

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1"
                    disabled={isReplacing}
                >
                    <XIcon className="w-5 h-5 text-shopping-text-muted" />
                </button>

                {/* Header */}
                <div className="px-5 pb-4">
                    <h2 className="text-[16px] font-medium text-shopping-text">
                        {t("replaceWith")}
                    </h2>
                    <p className="text-[12px] text-shopping-text-muted mt-2">
                        {t("replacementDescription")}
                    </p>
                </div>

                {/* Products grid */}
                <div className="flex-1 overflow-y-auto px-5 pb-4">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Spinner className="h-8 w-8" />
                        </div>
                    ) : replacements.length === 0 ? (
                        <div className="text-center py-8 text-shopping-text-muted">
                            {t("noReplacements")}
                        </div>
                    ) : (
                        <div className="flex flex-wrap justify-center gap-3">
                            {replacements.map((product) => (
                                <ReplacementCard
                                    key={product.id}
                                    product={product}
                                    shopId={shopId}
                                    onSelect={() => handleSelectProduct(product)}
                                    disabled={isReplacing}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Bottom button */}
                <div className="p-4 pt-2">
                    <button
                        onClick={onClose}
                        disabled={isReplacing}
                        className="w-full h-12 bg-brand-600 text-white rounded-lg text-[16px] font-medium disabled:opacity-50"
                    >
                        {t("returnToList")}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Simplified product card for replacement selection
interface ReplacementCardProps {
    product: ProductType;
    shopId: string | null;
    onSelect: () => void;
    disabled?: boolean;
}

function ReplacementCard({ product, shopId, onSelect, disabled }: ReplacementCardProps) {
    // Get price for selected shop or min price
    const price = useMemo(() => {
        if (shopId) {
            const shopPrice = product.prices.find((p) => p.shop.id === shopId);
            if (shopPrice) return shopPrice.price;
        }
        // Fallback to min price
        const availablePrices = product.prices.filter((p) => p.available);
        if (availablePrices.length === 0) return 0;
        return Math.min(...availablePrices.map((p) => p.price));
    }, [product.prices, shopId]);

    return (
        <div
            onClick={disabled ? undefined : onSelect}
            className={cn(
                "w-[144px] flex-shrink-0 flex flex-col gap-2 cursor-pointer",
                disabled && "opacity-50 cursor-not-allowed"
            )}
        >
            {/* Image */}
            <div className="h-[144px] w-full rounded-[20px] bg-shopping-placeholder overflow-hidden relative">
                <img
                    src={product.image_url || "/img.png"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.currentTarget.src = "/img.png";
                    }}
                />

                {/* Store logos */}
                {product.prices.length > 0 && (
                    <div className="absolute bottom-2 right-2 flex items-center h-[13px] pr-1">
                        {product.prices.slice(0, 3).map((priceInfo, index) => (
                            <div
                                key={priceInfo.shop.id}
                                className="w-[13px] h-[13px] rounded-full bg-white overflow-hidden"
                                style={{
                                    marginRight:
                                        index < Math.min(product.prices.length, 3) - 1 ? "-4px" : 0,
                                }}
                            >
                                <StoreIcon
                                    storeName={priceInfo.shop.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Title */}
            <div className="flex flex-col text-[12px] font-semibold">
                <p className="text-shopping-text line-clamp-2 leading-tight">{product.name}</p>
                <p className="text-shopping-text-muted">{product.unit}</p>
            </div>

            {/* Price button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) onSelect();
                }}
                disabled={disabled}
                className="flex items-center justify-center gap-1 h-8 px-3 rounded-full bg-[#f0f2f4] w-fit disabled:opacity-50"
            >
                <span className="text-[14px] font-semibold text-brand-600">{price} RSD</span>
                <CheckIcon className="w-4 h-4 text-brand-600" />
            </button>
        </div>
    );
}
