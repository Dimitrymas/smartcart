import * as React from "react";

import { cn } from "@/shared/utils/cx";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                "min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-xs transition-all outline-none resize-none",
                "placeholder:text-gray-500",
                "focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500/20",
                "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50",
                "aria-invalid:border-error-500 aria-invalid:ring-error-500/20",
                className
            )}
            {...props}
        />
    );
}

export { Textarea };
