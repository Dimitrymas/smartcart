"use client";

import { useEffect, useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "./client";

interface I18nProviderProps {
    children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        // Wait for client-side mount to avoid hydration mismatch
        // Language detection happens on client, so we render only after mount
        if (i18n.isInitialized) {
            setIsReady(true);
        } else {
            const handleInitialized = () => setIsReady(true);
            i18n.on("initialized", handleInitialized);
            return () => {
                i18n.off("initialized", handleInitialized);
            };
        }
    }, []);

    // Prevent hydration mismatch - render nothing on server
    if (!isReady) {
        return null;
    }

    return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
