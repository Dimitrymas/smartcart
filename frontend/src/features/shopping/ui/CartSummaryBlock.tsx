"use client";

import { useTranslation } from "react-i18next";
import { Card } from "@/shared/components/ui/card";
import { ShoppingCartIcon } from "lucide-react";

interface CartSummaryBlockProps {
    total: number;
    itemsCount: number;
}

export function CartSummaryBlock({ total, itemsCount }: CartSummaryBlockProps) {
    const { t } = useTranslation("shopping");

    return (
        <Card className="p-3 bg-muted">
            <div className="flex items-center gap-2">
                <ShoppingCartIcon className="w-5 h-5" />
                <span className="text-sm">
                    {t("inCart")}: <span className="font-bold">{total} RSD</span> (
                    {t("items", { count: itemsCount })})
                </span>
            </div>
        </Card>
    );
}
