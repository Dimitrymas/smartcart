"use client";

import React, { FC } from "react";
import { useTranslation } from "react-i18next";
import { AuthForm, AuthFormData } from "@/features/auth/ui/AuthForm";
import { useMutation } from "@apollo/client/react";
import { GoogleAuthUrlDocument, LoginDocument } from "@/shared/api/graphql";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/shared/store/user-store";

export const LoginForm: FC = () => {
    const { t } = useTranslation(["auth", "common"]);
    const router = useRouter();
    const authorize = useUserStore((state) => state.authorize);

    const [loginMutation, { loading }] = useMutation(LoginDocument, {
        errorPolicy: "all",
    });

    const [googleUrlMutation, { loading: googleLoading }] = useMutation(GoogleAuthUrlDocument, {
        errorPolicy: "all",
    });

    const handleLogin = async (info: AuthFormData) => {
        try {
            const result = await loginMutation({
                variables: {
                    data: {
                        email: info.email,
                        password: info.password,
                    },
                },
            });

            if (result.error) {
                // Error handled by errorLink
                return;
            }

            if (result.data?.login) {
                authorize(result.data.login);
                toast.success(t("auth:messages.loginSuccess"));
                router.push("/shopping");
            }
        } catch (err) {
            console.error("Network error:", err);
            toast.error(t("auth:messages.networkError"));
        }
    };

    const handleGoogleAuth = async () => {
        try {
            const result = await googleUrlMutation();
            if (result.data?.googleAuthUrl) {
                window.location.assign(result.data.googleAuthUrl.url);
            }
        } catch (err) {
            console.error("Google auth error:", err);
            toast.error(t("auth:messages.googleError"));
        }
    };

    return (
        <AuthForm
            authActionType="login"
            handleSubmit={handleLogin}
            handleGoogleAuth={handleGoogleAuth}
            isLoading={loading}
            isGoogleLoading={googleLoading}
        />
    );
};
