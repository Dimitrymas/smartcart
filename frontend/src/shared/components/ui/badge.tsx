import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/utils/cx";

const badgeVariants = cva(
    "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors [&>svg]:size-3 [&>svg]:mr-1",
    {
        variants: {
            variant: {
                default: "border-transparent bg-brand-600 text-white",
                secondary: "border-transparent bg-secondary text-gray-900",
                destructive: "border-transparent bg-error-600 text-white",
                outline: "border-gray-300 text-gray-700",
                success: "border-transparent bg-success-600 text-white",
                warning: "border-transparent bg-warning-600 text-white",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

function Badge({
    className,
    variant,
    asChild = false,
    ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot : "span";

    return (
        <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
    );
}

export { Badge, badgeVariants };
