import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { I18nProvider } from "@/shared/i18n";
import ApolloWrapper from "@/shared/api/apollo/apolloProvider";
import { RouteProvider } from "@/shared/providers/router-provider";
import { Theme } from "@/shared/providers/theme";
import { Toaster } from "@/shared/components/toaster";
import { AppUrlListener } from "@/shared/providers/AppUrlListener";
import "./globals.css";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
    title: "SmartCart",
    description: "Your intelligent shopping assistant",
    manifest: "/manifest.json",
    themeColor: "#6366f1",
    appleWebApp: {
        capable: true,
        statusBarStyle: "default",
        title: "SmartCart",
    },
    formatDetection: {
        telephone: false,
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} antialiased`}>
                <I18nProvider>
                    <ApolloWrapper>
                        <RouteProvider>
                            <Theme>
                                <AppUrlListener />
                                {children}
                                <Toaster />
                            </Theme>
                        </RouteProvider>
                    </ApolloWrapper>
                </I18nProvider>
            </body>
        </html>
    );
}
