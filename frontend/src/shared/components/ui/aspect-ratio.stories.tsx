import type { Story } from "@ladle/react";
import { AspectRatio } from "./aspect-ratio";

export const Default: Story = () => (
    <div className="w-[300px]">
        <AspectRatio ratio={16 / 9}>
            <div className="flex h-full w-full items-center justify-center rounded-md bg-gray-200 text-gray-500">
                16:9
            </div>
        </AspectRatio>
    </div>
);

export const Ratios: Story = () => (
    <div className="grid grid-cols-3 gap-4">
        <div>
            <p className="mb-2 text-sm text-gray-500">1:1</p>
            <AspectRatio ratio={1}>
                <div className="flex h-full w-full items-center justify-center rounded-md bg-gray-200 text-gray-500">
                    1:1
                </div>
            </AspectRatio>
        </div>
        <div>
            <p className="mb-2 text-sm text-gray-500">4:3</p>
            <AspectRatio ratio={4 / 3}>
                <div className="flex h-full w-full items-center justify-center rounded-md bg-gray-200 text-gray-500">
                    4:3
                </div>
            </AspectRatio>
        </div>
        <div>
            <p className="mb-2 text-sm text-gray-500">16:9</p>
            <AspectRatio ratio={16 / 9}>
                <div className="flex h-full w-full items-center justify-center rounded-md bg-gray-200 text-gray-500">
                    16:9
                </div>
            </AspectRatio>
        </div>
    </div>
);

export const WithImage: Story = () => (
    <div className="w-[400px]">
        <AspectRatio ratio={16 / 9}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=800&dpr=2&q=80"
                alt="Photo"
                className="h-full w-full rounded-md object-cover"
            />
        </AspectRatio>
    </div>
);
