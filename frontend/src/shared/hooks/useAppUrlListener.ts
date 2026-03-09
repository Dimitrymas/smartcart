"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App, URLOpenListenerEvent } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

/**
 * Listens for deep links (App Links) and navigates to the appropriate route.
 * Used for OAuth callback handling on mobile.
 */
export function useAppUrlListener() {
    const router = useRouter();

    useEffect(() => {
        // Only run on native platforms
        if (!Capacitor.isNativePlatform()) {
            return;
        }

        const handleAppUrlOpen = (event: URLOpenListenerEvent) => {
            const url = new URL(event.url);

            // Extract path and search params
            const path = url.pathname + url.search;

            console.log("[Deep Link] Received:", event.url);
            console.log("[Deep Link] Navigating to:", path);

            // Navigate to the path (e.g., /auth/oauth/google?code=...&state=...)
            router.push(path);
        };

        App.addListener("appUrlOpen", handleAppUrlOpen);

        return () => {
            App.removeAllListeners();
        };
    }, [router]);
}
