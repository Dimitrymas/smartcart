"use client";

import { useTranslation } from "react-i18next";
import { useUserStore } from "@/shared/store/user-store";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/shared/components/ui/card";

export default function HomePage() {
    const { t } = useTranslation(["home", "auth"]);
    const { user, unAuthorize } = useUserStore();

    const handleLogout = () => {
        unAuthorize();
    };

    return (
        <div className="flex h-full items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">{t("home:welcome")}</CardTitle>
                    <CardDescription>
                        {t("home:loggedInAs", { email: user?.email })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-muted-foreground">{t("home:description")}</p>
                    <Button onClick={handleLogout} variant="outline" className="w-full">
                        {t("auth:logout")}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
