"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { ArrowLeftIcon, ChevronRightIcon, LogOutIcon, GlobeIcon } from "lucide-react";
import { useUserStore } from "@/shared/store/user-store";
import { I18N_CONFIG, type SupportedLanguage } from "@/shared/i18n/config";
import { ROUTES } from "@/shared/constants/routes";

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
    en: "English",
    ru: "Русский",
    sr: "Srpski",
};

export function SettingsContainer() {
    const { t, i18n } = useTranslation("common");
    const router = useRouter();
    const { unAuthorize } = useUserStore();

    const currentLanguage = i18n.language as SupportedLanguage;

    const handleBack = () => {
        router.back();
    };

    const handleLanguageChange = (lang: SupportedLanguage) => {
        i18n.changeLanguage(lang);
        localStorage.setItem(I18N_CONFIG.storageKey, lang);
    };

    const handleLogout = () => {
        unAuthorize();
        router.push(ROUTES.LOGIN);
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 max-w-md mx-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-2">
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleBack}
                        className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-200"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <h1 className="text-[20px] font-semibold">{t("settings.title")}</h1>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-4 py-4 space-y-4">
                {/* Language section */}
                <div className="bg-white rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <GlobeIcon className="w-5 h-5 text-gray-500" />
                            <span className="text-[14px] font-medium">
                                {t("settings.language")}
                            </span>
                        </div>
                    </div>
                    {I18N_CONFIG.supportedLanguages.map((lang) => (
                        <button
                            key={lang}
                            onClick={() => handleLanguageChange(lang)}
                            className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                        >
                            <span className="text-[14px]">{LANGUAGE_NAMES[lang]}</span>
                            {currentLanguage === lang && (
                                <div className="w-5 h-5 rounded-full bg-brand-600 flex items-center justify-center">
                                    <svg
                                        className="w-3 h-3 text-white"
                                        viewBox="0 0 12 12"
                                        fill="none"
                                    >
                                        <path
                                            d="M2 6L5 9L10 3"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            )}
                        </button>
                    ))}
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full bg-white rounded-2xl px-4 py-4 flex items-center gap-3 text-red-500"
                >
                    <LogOutIcon className="w-5 h-5" />
                    <span className="text-[14px] font-medium">{t("settings.logout")}</span>
                </button>
            </div>
        </div>
    );
}
