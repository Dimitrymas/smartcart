import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/utils/cx";

const alertVariants = cva(
    "relative w-full rounded-lg border p-4 text-sm [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-5 [&>svg+div]:pl-7",
    {
        variants: {
            variant: {
                default: "border-gray-200 bg-white text-gray-900 [&>svg]:text-gray-600",
                destructive: "border-error-200 bg-error-50 text-error-700 [&>svg]:text-error-600",
                success:
                    "border-success-200 bg-success-50 text-success-700 [&>svg]:text-success-600",
                warning:
                    "border-warning-600/20 bg-warning-50 text-warning-600 [&>svg]:text-warning-600",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

function Alert({
    className,
    variant,
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
    return (
        <div
            data-slot="alert"
            role="alert"
            className={cn(alertVariants({ variant }), className)}
            {...props}
        />
    );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"h5">) {
    return (
        <h5
            data-slot="alert-title"
            className={cn("mb-1 font-medium leading-none tracking-tight", className)}
            {...props}
        />
    );
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="alert-description"
            className={cn("text-sm opacity-90 [&_p]:leading-relaxed", className)}
            {...props}
        />
    );
}

export { Alert, AlertTitle, AlertDescription };
