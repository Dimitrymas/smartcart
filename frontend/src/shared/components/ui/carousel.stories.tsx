import type { Story } from "@ladle/react";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "./carousel";
import { Card, CardContent } from "./card";

export const Default: Story = () => (
    <Carousel className="w-full max-w-xs mx-auto">
        <CarouselContent>
            {Array.from({ length: 5 }).map((_, index) => (
                <CarouselItem key={index}>
                    <Card>
                        <CardContent className="flex aspect-square items-center justify-center p-6">
                            <span className="text-4xl font-semibold">{index + 1}</span>
                        </CardContent>
                    </Card>
                </CarouselItem>
            ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
    </Carousel>
);

export const MultipleItems: Story = () => (
    <Carousel className="w-full max-w-sm mx-auto">
        <CarouselContent className="-ml-2">
            {Array.from({ length: 6 }).map((_, index) => (
                <CarouselItem key={index} className="pl-2 basis-1/3">
                    <Card>
                        <CardContent className="flex aspect-square items-center justify-center p-2">
                            <span className="text-2xl font-semibold">{index + 1}</span>
                        </CardContent>
                    </Card>
                </CarouselItem>
            ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
    </Carousel>
);

export const Vertical: Story = () => (
    <Carousel orientation="vertical" className="w-full max-w-xs mx-auto">
        <CarouselContent className="-mt-2 h-[200px]">
            {Array.from({ length: 5 }).map((_, index) => (
                <CarouselItem key={index} className="pt-2 basis-1/2">
                    <Card>
                        <CardContent className="flex items-center justify-center p-6">
                            <span className="text-2xl font-semibold">{index + 1}</span>
                        </CardContent>
                    </Card>
                </CarouselItem>
            ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
    </Carousel>
);
