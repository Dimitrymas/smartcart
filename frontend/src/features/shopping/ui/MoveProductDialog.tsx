"use client";

import { useTranslation } from "react-i18next";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
    AlertDialogCancel,
} from "@/shared/components/ui/alert-dialog";
import { ArrowRightIcon, AlertCircleIcon } from "lucide-react";
import { StoreIcon } from "./StoreIcon";

interface MoveProductDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    productName: string;
    fromStoreName: string;
    toStoreName: string;
    oldPrice: number;
    newPrice: number | null; // null if product not available in target store
}

export function MoveProductDialog({
    isOpen,
    onClose,
    onConfirm,
    productName,
    fromStoreName,
    toStoreName,
    oldPrice,
    newPrice,
}: MoveProductDialogProps) {
    const { t } = useTranslation("shopping");
    const isAvailable = newPrice !== null;

    return (
        <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t("moveProductTitle")}</AlertDialogTitle>
                    <AlertDialogDescription className="pt-2">
                        {t("moveProductDescription", {
                            product: productName,
                            fromStore: fromStoreName,
                            toStore: toStoreName,
                        })}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {/* Store transition visualization */}
                <div className="flex items-center justify-center gap-3 py-4">
                    <div className="flex flex-col items-center gap-1">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200">
                            <StoreIcon storeName={fromStoreName} className="w-full h-full" />
                        </div>
                        <span className="text-xs text-shopping-text-muted">{fromStoreName}</span>
                    </div>
                    <ArrowRightIcon className="w-5 h-5 text-shopping-text-muted" />
                    <div className="flex flex-col items-center gap-1">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200">
                            <StoreIcon storeName={toStoreName} className="w-full h-full" />
                        </div>
                        <span className="text-xs text-shopping-text-muted">{toStoreName}</span>
                    </div>
                </div>

                {/* Price change or unavailable warning */}
                {isAvailable ? (
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-shopping-text">
                        {t("priceWillChange", {
                            oldPrice: Math.round(oldPrice),
                            newPrice: Math.round(newPrice),
                        })}
                    </div>
                ) : (
                    <div className="bg-red-50 rounded-lg p-3 flex items-center gap-2">
                        <AlertCircleIcon className="w-4 h-4 text-red-500 flex-shrink-0" />
                        <span className="text-sm text-red-700">
                            {t("productNotAvailable", { store: toStoreName })}
                        </span>
                    </div>
                )}

                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onClose}>{t("cancel")}</AlertDialogCancel>
                    {isAvailable && (
                        <AlertDialogAction onClick={onConfirm}>{t("move")}</AlertDialogAction>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
