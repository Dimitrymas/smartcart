"use client";

import React, { FC, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { GoogleIcon } from "@/shared/components/icon/googleIcon";
import { LineSeparator } from "@/shared/components/LineSeparator";
import { LanguageSwitcher } from "@/shared/components/LanguageSwitcher";
import { ROUTES } from "@/shared/constants/routes";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import { Input } from "@/shared/components/ui/input";

interface AuthFormProps {
    authActionType: "login" | "signup";
    handleSubmit: (info: AuthFormData) => void | Promise<void>;
    handleGoogleAuth: () => void | Promise<void>;
    isLoading?: boolean;
    isGoogleLoading?: boolean;
}

export interface AuthFormData {
    email: string;
    password: string;
}

export const AuthForm: FC<AuthFormProps> = ({
    authActionType,
    handleSubmit,
    handleGoogleAuth,
    isLoading = false,
    isGoogleLoading = false,
}) => {
    const { t } = useTranslation(["auth", "common"]);
    const [info, setInfo] = useState<AuthFormData>({ email: "", password: "" });
    const isLogin = authActionType === "login";

    const content = {
        title: isLogin ? t("auth:login.title") : t("auth:signup.title"),
        description: isLogin ? t("auth:login.description") : t("auth:signup.description"),
        submitText: isLogin ? t("auth:login.submit") : t("auth:signup.submit"),
        footerText: isLogin ? t("auth:login.noAccount") : t("auth:signup.hasAccount"),
        linkText: isLogin ? t("auth:login.createAccount") : t("auth:signup.loginHere"),
        linkHref: isLogin ? ROUTES.SIGNUP : ROUTES.LOGIN,
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSubmit(info);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4 relative">
            {/* Language switcher in top right corner */}
            <div className="absolute top-4 right-4">
                <LanguageSwitcher />
            </div>

            <Card className="w-full max-w-[400px]">
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-bold">{content.title}</CardTitle>
                    <CardDescription>{content.description}</CardDescription>
                </CardHeader>

                <CardContent className="grid gap-6">
                    <form onSubmit={onSubmit} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email">{t("auth:form.email")}</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder={t("auth:form.emailPlaceholder")}
                                value={info.email}
                                onChange={(e) => setInfo({ ...info, email: e.target.value })}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">{t("auth:form.password")}</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder={t("auth:form.passwordPlaceholder")}
                                value={info.password}
                                onChange={(e) => setInfo({ ...info, password: e.target.value })}
                            />
                        </div>

                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? t("common:loading") : content.submitText}
                        </Button>
                    </form>

                    <div className="relative">
                        <LineSeparator text={t("common:or")} />
                    </div>

                    <Button
                        variant="outline"
                        type="button"
                        className="w-full"
                        onClick={handleGoogleAuth}
                        disabled={isGoogleLoading}
                    >
                        <GoogleIcon />
                        {isGoogleLoading ? t("common:loading") : t("auth:google.continue")}
                    </Button>
                </CardContent>

                <CardFooter className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
                    <span>{content.footerText}</span>
                    <Link
                        href={content.linkHref}
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                        {content.linkText}
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
};
