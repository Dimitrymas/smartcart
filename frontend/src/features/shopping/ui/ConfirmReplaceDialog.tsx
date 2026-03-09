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
import { RefreshCwIcon } from "lucide-react";

interface ConfirmReplaceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    originalProductName: string;
    replacementProductName: string;
    originalPrice: number;
    replacementPrice: number;
}

export function ConfirmReplaceDialog({
    isOpen,
    onClose,
    onConfirm,
    originalProductName,
    replacementProductName,
    originalPrice,
    replacementPrice,
}: ConfirmReplaceDialogProps) {
    const { t } = useTranslation("shopping");
    const priceDiff = replacementPrice - originalPrice;

    return (
        <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                            <RefreshCwIcon className="w-5 h-5 text-brand-600" />
                        </div>
                        <AlertDialogTitle>{t("confirmReplace")}</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="pt-2">
                        {t("confirmReplaceDescription", {
                            original: originalProductName,
                            replacement: replacementProductName,
                        })}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {/* Price comparison */}
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-shopping-text-muted line-through">
                            {originalProductName}
                        </span>
                        <span className="text-shopping-text-muted line-through">
                            {Math.round(originalPrice)} RSD
                        </span>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                        <span className="text-shopping-text">{replacementProductName}</span>
                        <span className="text-shopping-text">
                            {Math.round(replacementPrice)} RSD
                        </span>
                    </div>
                    {priceDiff !== 0 && (
                        <div className="pt-1 border-t border-gray-200 flex justify-end">
                            <span
                                className={
                                    priceDiff > 0
                                        ? "text-red-500 text-sm"
                                        : "text-green-500 text-sm"
                                }
                            >
                                {priceDiff > 0 ? "+" : ""}
                                {Math.round(priceDiff)} RSD
                            </span>
                        </div>
                    )}
                </div>

                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onClose}>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>{t("replace")}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
