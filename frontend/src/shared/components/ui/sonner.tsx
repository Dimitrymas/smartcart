"use client";

import {
    CircleCheckIcon,
    InfoIcon,
    Loader2Icon,
    OctagonXIcon,
    TriangleAlertIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
    const { theme = "system" } = useTheme();

    return (
        <Sonner
            theme={theme as ToasterProps["theme"]}
            className="toaster group"
            icons={{
                success: <CircleCheckIcon className="size-4 text-success-600" />,
                info: <InfoIcon className="size-4 text-brand-600" />,
                warning: <TriangleAlertIcon className="size-4 text-warning-600" />,
                error: <OctagonXIcon className="size-4 text-error-600" />,
                loading: <Loader2Icon className="size-4 animate-spin text-gray-600" />,
            }}
            style={
                {
                    "--normal-bg": "var(--color-white)",
                    "--normal-text": "var(--color-gray-900)",
                    "--normal-border": "var(--color-gray-200)",
                    "--border-radius": "var(--radius)",
                } as React.CSSProperties
            }
            {...props}
        />
    );
};

export { Toaster };
