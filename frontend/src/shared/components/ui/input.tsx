import * as React from "react";

import { cn } from "@/shared/utils/cx";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
    return (
        <input
            type={type}
            data-slot="input"
            className={cn(
                "h-10 w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-xs transition-all outline-none",
                "placeholder:text-gray-500",
                "focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500/20",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50",
                "aria-invalid:border-error-500 aria-invalid:ring-error-500/20",
                className
            )}
            {...props}
        />
    );
}

export { Input };
