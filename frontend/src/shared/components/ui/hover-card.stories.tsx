import type { Story } from "@ladle/react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Button } from "./button";
import { CalendarIcon } from "lucide-react";

export const Default: Story = () => (
    <HoverCard>
        <HoverCardTrigger asChild>
            <Button variant="link">@nextjs</Button>
        </HoverCardTrigger>
        <HoverCardContent>
            <div className="flex justify-between space-x-4">
                <Avatar>
                    <AvatarImage src="https://github.com/vercel.png" />
                    <AvatarFallback>VC</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                    <h4 className="text-sm font-semibold">@nextjs</h4>
                    <p className="text-sm text-gray-500">
                        The React Framework – created and maintained by @vercel.
                    </p>
                    <div className="flex items-center pt-2">
                        <CalendarIcon className="mr-2 size-4 text-gray-400" />
                        <span className="text-xs text-gray-500">Joined December 2021</span>
                    </div>
                </div>
            </div>
        </HoverCardContent>
    </HoverCard>
);

export const Simple: Story = () => (
    <HoverCard>
        <HoverCardTrigger asChild>
            <span className="text-sm underline cursor-pointer">Hover me</span>
        </HoverCardTrigger>
        <HoverCardContent>
            <p className="text-sm">This is a simple hover card with some text content.</p>
        </HoverCardContent>
    </HoverCard>
);
