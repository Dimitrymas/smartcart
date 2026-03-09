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
import { AlertTriangleIcon } from "lucide-react";

interface UnavailableProductsDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    storeName: string;
    unavailableCount: number;
}

export function UnavailableProductsDialog({
    isOpen,
    onClose,
    onConfirm,
    storeName,
    unavailableCount,
}: UnavailableProductsDialogProps) {
    const { t } = useTranslation("shopping");

    return (
        <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                            <AlertTriangleIcon className="w-5 h-5 text-amber-600" />
                        </div>
                        <AlertDialogTitle>{t("unavailableProductsTitle")}</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="pt-2">
                        {t("unavailableProductsDescription", {
                            count: unavailableCount,
                            store: storeName,
                        })}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onClose}>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>{t("continueAnyway")}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
