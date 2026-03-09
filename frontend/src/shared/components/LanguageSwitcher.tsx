"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/shared/i18n";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cx";

const LANGUAGE_LABELS: Record<string, string> = {
    en: "EN",
    ru: "RU",
    sr: "SR",
};

interface LanguageSwitcherProps {
    className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
    const { language, changeLanguage, supportedLanguages } = useLanguage();
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch by rendering only after mount
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    return (
        <div className={cn("flex gap-1 p-1 rounded-lg bg-muted/50", className)}>
            {supportedLanguages.map((lang) => (
                <Button
                    key={lang}
                    variant={language === lang ? "default" : "ghost"}
                    size="sm"
                    onClick={() => changeLanguage(lang)}
                    className="min-w-[40px] px-2"
                >
                    {LANGUAGE_LABELS[lang] || lang.toUpperCase()}
                </Button>
            ))}
        </div>
    );
}
