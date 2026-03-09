import type { Story } from "@ladle/react";
import { Skeleton } from "./skeleton";

export const Default: Story = () => <Skeleton className="h-4 w-[200px]" />;

export const CardSkeleton: Story = () => (
    <div className="flex flex-col gap-4 w-[300px]">
        <Skeleton className="h-[125px] w-full rounded-xl" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
        </div>
    </div>
);

export const ProfileSkeleton: Story = () => (
    <div className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-[150px]" />
            <Skeleton className="h-4 w-[100px]" />
        </div>
    </div>
);

export const TableSkeleton: Story = () => (
    <div className="space-y-3">
        <div className="flex gap-4">
            <Skeleton className="h-6 w-[100px]" />
            <Skeleton className="h-6 w-[150px]" />
            <Skeleton className="h-6 w-[100px]" />
        </div>
        {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[150px]" />
                <Skeleton className="h-4 w-[100px]" />
            </div>
        ))}
    </div>
);
