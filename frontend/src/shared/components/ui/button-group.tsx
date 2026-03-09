import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/utils/cx";
import { Separator } from "@/shared/components/ui/separator";

const buttonGroupVariants = cva(
    "flex w-fit items-stretch isolate rounded-md border border-gray-300 overflow-hidden [&>*]:border-0 [&>*]:rounded-none [&>*]:shadow-none [&>*]:hover:text-brand-600 [&>*]:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md has-[>[data-slot=button-group]]:gap-2",
    {
        variants: {
            orientation: {
                horizontal:
                    "[&>*:not(:last-child)]:border-r [&>*:not(:last-child)]:border-gray-300",
                vertical:
                    "flex-col [&>*:not(:last-child)]:border-b [&>*:not(:last-child)]:border-gray-300",
            },
        },
        defaultVariants: {
            orientation: "horizontal",
        },
    }
);

function ButtonGroup({
    className,
    orientation,
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
    return (
        <div
            role="group"
            data-slot="button-group"
            data-orientation={orientation}
            className={cn(buttonGroupVariants({ orientation }), className)}
            {...props}
        />
    );
}

function ButtonGroupText({
    className,
    asChild = false,
    ...props
}: React.ComponentProps<"div"> & {
    asChild?: boolean;
}) {
    const Comp = asChild ? Slot : "div";

    return (
        <Comp
            className={cn(
                "bg-gray-100 flex items-center gap-2 rounded-md border border-gray-300 px-4 text-sm font-medium shadow-xs [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
                className
            )}
            {...props}
        />
    );
}

function ButtonGroupSeparator({
    className,
    orientation = "vertical",
    ...props
}: React.ComponentProps<typeof Separator>) {
    return (
        <Separator
            data-slot="button-group-separator"
            orientation={orientation}
            className={cn(
                "bg-gray-300 relative !m-0 self-stretch data-[orientation=vertical]:h-auto",
                className
            )}
            {...props}
        />
    );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
