import type { Story } from "@ladle/react";
import { Progress } from "./progress";

export const Default: Story = () => <Progress value={60} />;

export const Values: Story = () => (
    <div className="flex flex-col gap-4 w-[300px]">
        <div className="space-y-2">
            <span className="text-sm text-gray-600">0%</span>
            <Progress value={0} />
        </div>
        <div className="space-y-2">
            <span className="text-sm text-gray-600">25%</span>
            <Progress value={25} />
        </div>
        <div className="space-y-2">
            <span className="text-sm text-gray-600">50%</span>
            <Progress value={50} />
        </div>
        <div className="space-y-2">
            <span className="text-sm text-gray-600">75%</span>
            <Progress value={75} />
        </div>
        <div className="space-y-2">
            <span className="text-sm text-gray-600">100%</span>
            <Progress value={100} />
        </div>
    </div>
);

export const WithLabel: Story = () => (
    <div className="w-[300px]">
        <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">Uploading...</span>
            <span className="text-sm text-gray-600">66%</span>
        </div>
        <Progress value={66} />
    </div>
);
