"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { ChevronDownIcon, ArrowLeftIcon, SettingsIcon, BookmarkIcon } from "lucide-react";
import { useUserStore } from "@/shared/store/user-store";
import { ROUTES } from "@/shared/constants/routes";
import { LocationSheet } from "./LocationSheet";

interface ShoppingHeaderProps {
    showBack?: boolean;
    showSettings?: boolean;
    showBookmark?: boolean;
    rightContent?: React.ReactNode;
}

export function ShoppingHeader({
    showBack = false,
    showSettings = true,
    showBookmark = false,
    rightContent,
}: ShoppingHeaderProps) {
    const { t } = useTranslation("shopping");
    const router = useRouter();
    const { user } = useUserStore();
    const [isLocationSheetOpen, setIsLocationSheetOpen] = useState(false);

    // Get display address from user or show default
    const displayAddress = user?.locationAddress || t("selectLocation");

    return (
        <>
            <div className="flex-shrink-0 px-6 pt-6 pb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                    {showBack && (
                        <button
                            onClick={() => router.back()}
                            className="w-10 h-10 rounded-full bg-[#f0f2f4] flex items-center justify-center"
                        >
                            <ArrowLeftIcon className="w-5 h-5 text-[#4f5152]" />
                        </button>
                    )}
                    <div className="flex flex-col gap-1">
                        <p className="text-[12px] text-[#a6a6a6]">{t("addressHint")}</p>
                        <button
                            onClick={() => setIsLocationSheetOpen(true)}
                            className="flex items-center gap-3"
                        >
                            <span className="text-[14px] text-black truncate max-w-[200px]">
                                {displayAddress}
                            </span>
                            <ChevronDownIcon className="w-4 h-4 text-black flex-shrink-0" />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {rightContent}
                    {showBookmark && (
                        <button className="w-10 h-10 rounded-full bg-[#f0f2f4] flex items-center justify-center">
                            <BookmarkIcon className="w-5 h-5 text-[#4f5152]" />
                        </button>
                    )}
                    {showSettings && (
                        <button
                            onClick={() => router.push(ROUTES.SETTINGS)}
                            className="w-10 h-10 rounded-full bg-[#f0f2f4] flex items-center justify-center"
                        >
                            <SettingsIcon className="w-5 h-5 text-[#4f5152]" />
                        </button>
                    )}
                </div>
            </div>

            {/* Location selection sheet */}
            <LocationSheet
                isOpen={isLocationSheetOpen}
                onClose={() => setIsLocationSheetOpen(false)}
            />
        </>
    );
}
