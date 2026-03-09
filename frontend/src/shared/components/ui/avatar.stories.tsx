import type { Story } from "@ladle/react";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

export const Default: Story = () => (
    <Avatar>
        <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
        <AvatarFallback>CN</AvatarFallback>
    </Avatar>
);

export const WithFallback: Story = () => (
    <Avatar>
        <AvatarImage src="/broken-image.jpg" alt="Broken" />
        <AvatarFallback>JD</AvatarFallback>
    </Avatar>
);

export const Sizes: Story = () => (
    <div className="flex items-center gap-4">
        <Avatar className="size-6">
            <AvatarFallback className="text-xs">XS</AvatarFallback>
        </Avatar>
        <Avatar className="size-8">
            <AvatarFallback>SM</AvatarFallback>
        </Avatar>
        <Avatar className="size-10">
            <AvatarFallback>MD</AvatarFallback>
        </Avatar>
        <Avatar className="size-12">
            <AvatarFallback>LG</AvatarFallback>
        </Avatar>
        <Avatar className="size-16">
            <AvatarFallback>XL</AvatarFallback>
        </Avatar>
    </div>
);

export const AvatarGroup: Story = () => (
    <div className="flex -space-x-2">
        <Avatar className="border-2 border-white">
            <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar className="border-2 border-white">
            <AvatarFallback>B</AvatarFallback>
        </Avatar>
        <Avatar className="border-2 border-white">
            <AvatarFallback>C</AvatarFallback>
        </Avatar>
        <Avatar className="border-2 border-white">
            <AvatarFallback>+3</AvatarFallback>
        </Avatar>
    </div>
);
