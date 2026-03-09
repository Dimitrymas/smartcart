import type { Story } from "@ladle/react";
import { Spinner } from "./spinner";
import { Button } from "./button";

export const Default: Story = () => <Spinner />;

export const Sizes: Story = () => (
    <div className="flex items-center gap-4">
        <Spinner className="size-3" />
        <Spinner className="size-4" />
        <Spinner className="size-6" />
        <Spinner className="size-8" />
    </div>
);

export const InButton: Story = () => (
    <Button disabled>
        <Spinner className="mr-2" />
        Loading...
    </Button>
);

export const Colors: Story = () => (
    <div className="flex items-center gap-4">
        <Spinner className="text-gray-500" />
        <Spinner className="text-brand-600" />
        <Spinner className="text-error-600" />
        <Spinner className="text-success-600" />
    </div>
);
