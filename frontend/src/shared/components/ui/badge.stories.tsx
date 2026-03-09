import type { Story } from "@ladle/react";
import { Badge } from "./badge";
import { CheckIcon, XIcon, AlertTriangleIcon } from "lucide-react";

export const Default: Story = () => <Badge>Badge</Badge>;

export const Variants: Story = () => (
    <div className="flex flex-wrap gap-2">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
    </div>
);

export const WithIcon: Story = () => (
    <div className="flex flex-wrap gap-2">
        <Badge variant="success">
            <CheckIcon />
            Completed
        </Badge>
        <Badge variant="destructive">
            <XIcon />
            Failed
        </Badge>
        <Badge variant="warning">
            <AlertTriangleIcon />
            Warning
        </Badge>
    </div>
);

export const StatusBadges: Story = () => (
    <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
            <Badge variant="success">Active</Badge>
            <span className="text-sm">User is online</span>
        </div>
        <div className="flex items-center gap-2">
            <Badge variant="secondary">Pending</Badge>
            <span className="text-sm">Awaiting approval</span>
        </div>
        <div className="flex items-center gap-2">
            <Badge variant="destructive">Expired</Badge>
            <span className="text-sm">Subscription ended</span>
        </div>
    </div>
);
