"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Spinner } from "@/shared/components/ui/spinner";

// AI sparkle icon for loading state
function AISparkleIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </svg>
    );
}

const LOADING_MESSAGES_KEYS = [
    "loadingMessages.thinking",
    "loadingMessages.searching",
    "loadingMessages.comparing",
    "loadingMessages.findingBest",
    "loadingMessages.almostReady",
    "loadingMessages.checkingPrices",
    "loadingMessages.analyzingOptions",
] as const;

// Time intervals: first message shows longer, then they rotate
const FIRST_MESSAGE_DURATION = 3000; // 3 seconds
const MESSAGE_DURATION = 2500; // 2.5 seconds for subsequent messages

export function ThinkingIndicator() {
    const { t } = useTranslation("shopping");
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        // Set initial delay for first message
        const initialDelay = setTimeout(() => {
            setMessageIndex(1);
        }, FIRST_MESSAGE_DURATION);

        return () => clearTimeout(initialDelay);
    }, []);

    useEffect(() => {
        // Skip the effect for the first message (handled above)
        if (messageIndex === 0) return;

        const interval = setInterval(() => {
            setMessageIndex((prev) => {
                const next = prev + 1;
                // Loop back but skip index 0 (thinking) since it's too basic for later
                return next >= LOADING_MESSAGES_KEYS.length ? 1 : next;
            });
        }, MESSAGE_DURATION);

        return () => clearInterval(interval);
    }, [messageIndex]);

    const currentMessageKey = LOADING_MESSAGES_KEYS[messageIndex];

    return (
        <div className="flex flex-col gap-2 mt-6">
            <div className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center">
                <AISparkleIcon className="h-4 w-4 text-white" />
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Spinner className="h-4 w-4" />
                <span className="text-sm animate-pulse">{t(currentMessageKey)}</span>
            </div>
        </div>
    );
}
