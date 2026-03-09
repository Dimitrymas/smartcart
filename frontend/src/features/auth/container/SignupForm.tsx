"use client";

import React, { FC } from "react";
import { useTranslation } from "react-i18next";
import { AuthForm, AuthFormData } from "@/features/auth/ui/AuthForm";
import { useMutation } from "@apollo/client/react";
import { GoogleAuthUrlDocument, RegisterDocument } from "@/shared/api/graphql";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/shared/store/user-store";

export const SignUpForm: FC = () => {
    const { t } = useTranslation(["auth", "common"]);
    const router = useRouter();
    const authorize = useUserStore((state) => state.authorize);

    const [registerMutation, { loading }] = useMutation(RegisterDocument, {
        errorPolicy: "all",
    });

    const [googleUrlMutation, { loading: googleLoading }] = useMutation(GoogleAuthUrlDocument, {
        errorPolicy: "all",
    });

    const handleSignUp = async (info: AuthFormData) => {
        try {
            const result = await registerMutation({
                variables: {
                    data: {
                        email: info.email,
                        password: info.password,
                    },
                },
            });

            if (result?.error) {
                // Error handled by errorLink
                return;
            }

            if (result.data?.register) {
                authorize(result.data.register);
                toast.success(t("auth:messages.registerSuccess"));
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
            authActionType="signup"
            handleSubmit={handleSignUp}
            handleGoogleAuth={handleGoogleAuth}
            isLoading={loading}
            isGoogleLoading={googleLoading}
        />
    );
};
