"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui/button";
import { LanguageSwitcher } from "@/shared/components/LanguageSwitcher";
import { useUserStore } from "@/shared/store/user-store";
import { ROUTES } from "@/shared/constants/routes";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { LogOutIcon, UserIcon, ShoppingBagIcon, ShoppingCartIcon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { useListStore } from "@/shared/store/list-store";
import { cn } from "@/shared/utils/cx";

export function AppHeader() {
    const { t } = useTranslation("common");
    const pathname = usePathname();
    const { unAuthorize } = useUserStore();
    const itemsCount = useListStore((state) => state.getItemsCount());

    return (
        <header className="hidden md:block h-14 border-b border-border bg-background">
            <div className="flex h-full items-center justify-between px-4">
                <nav className="flex items-center h-full">
                    <Link
                        href={ROUTES.SHOPPING}
                        className={cn(
                            "flex items-center gap-2 px-4 h-full text-sm font-medium transition-colors border-b-2 -mb-px",
                            pathname.startsWith("/shopping")
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <ShoppingBagIcon className="h-4 w-4" />
                        <span>{t("nav.shopping")}</span>
                    </Link>
                    <Link
                        href={ROUTES.CART}
                        className={cn(
                            "flex items-center gap-2 px-4 h-full text-sm font-medium transition-colors border-b-2 -mb-px",
                            pathname === ROUTES.CART
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <div className="relative">
                            <ShoppingCartIcon className="h-4 w-4" />
                            {itemsCount > 0 && (
                                <Badge
                                    variant="destructive"
                                    className="absolute -top-2 -right-3 h-4 min-w-[1rem] px-1 text-[10px]"
                                >
                                    {itemsCount > 99 ? "99+" : itemsCount}
                                </Badge>
                            )}
                        </div>
                        <span>{t("nav.cart")}</span>
                    </Link>
                </nav>

                <div className="flex items-center gap-2">
                    <LanguageSwitcher />
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => unAuthorize()}
                        title={t("nav.logout")}
                    >
                        <LogOutIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </header>
    );
}

export function MobileNav() {
    const { t } = useTranslation("common");
    const pathname = usePathname();
    const { unAuthorize } = useUserStore();
    const itemsCount = useListStore((state) => state.getItemsCount());

    return (
        <nav className="md:hidden border-t border-border bg-background pb-safe">
            <div className="flex h-14 items-stretch">
                <Link
                    href={ROUTES.SHOPPING}
                    className={cn(
                        "flex flex-col items-center justify-center gap-0.5 flex-1 transition-colors",
                        pathname.startsWith("/shopping") ? "text-primary" : "text-muted-foreground"
                    )}
                >
                    <ShoppingBagIcon className="h-5 w-5" />
                    <span className="text-xs font-medium">{t("nav.shopping")}</span>
                </Link>

                <Link
                    href={ROUTES.CART}
                    className={cn(
                        "flex flex-col items-center justify-center gap-0.5 flex-1 transition-colors",
                        pathname === ROUTES.CART ? "text-primary" : "text-muted-foreground"
                    )}
                >
                    <div className="relative">
                        <ShoppingCartIcon className="h-5 w-5" />
                        {itemsCount > 0 && (
                            <Badge
                                variant="destructive"
                                className="absolute -top-1 -right-2 h-4 min-w-[1rem] px-1 text-[10px]"
                            >
                                {itemsCount > 99 ? "99+" : itemsCount}
                            </Badge>
                        )}
                    </div>
                    <span className="text-xs font-medium">{t("nav.cart")}</span>
                </Link>

                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            type="button"
                            className="flex flex-col items-center justify-center gap-0.5 flex-1 text-muted-foreground"
                        >
                            <UserIcon className="h-5 w-5" />
                            <span className="text-xs font-medium">{t("nav.profile")}</span>
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-auto p-3">
                        <div className="flex flex-col gap-3">
                            <LanguageSwitcher />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => unAuthorize()}
                                className="gap-2"
                            >
                                <LogOutIcon className="h-4 w-4" />
                                {t("nav.logout")}
                            </Button>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
        </nav>
    );
}
