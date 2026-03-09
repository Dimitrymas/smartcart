"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/shared/store/user-store";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const isAuthorized = useUserStore((s) => s.isAuthorized);

    useEffect(() => {
        if (!isAuthorized) {
            router.replace("/auth/login");
        }
    }, [isAuthorized, router]);

    if (!isAuthorized) {
        return null;
    }

    return (
        <div className="flex flex-col h-full">
            <main className="flex-1 min-h-0 overflow-hidden">{children}</main>
        </div>
    );
}
