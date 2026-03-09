import type { Story } from "@ladle/react";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "./sheet";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";

export const Default: Story = () => (
    <Sheet>
        <SheetTrigger asChild>
            <Button>Open Sheet</Button>
        </SheetTrigger>
        <SheetContent>
            <SheetHeader>
                <SheetTitle>Sheet Title</SheetTitle>
                <SheetDescription>This is a sheet description.</SheetDescription>
            </SheetHeader>
            <div className="p-4">
                <p className="text-sm text-gray-600">Sheet content goes here.</p>
            </div>
        </SheetContent>
    </Sheet>
);

export const Sides: Story = () => (
    <div className="flex gap-4">
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline">Right</Button>
            </SheetTrigger>
            <SheetContent side="right">
                <SheetHeader>
                    <SheetTitle>Right Sheet</SheetTitle>
                </SheetHeader>
            </SheetContent>
        </Sheet>
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline">Left</Button>
            </SheetTrigger>
            <SheetContent side="left">
                <SheetHeader>
                    <SheetTitle>Left Sheet</SheetTitle>
                </SheetHeader>
            </SheetContent>
        </Sheet>
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline">Top</Button>
            </SheetTrigger>
            <SheetContent side="top">
                <SheetHeader>
                    <SheetTitle>Top Sheet</SheetTitle>
                </SheetHeader>
            </SheetContent>
        </Sheet>
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline">Bottom</Button>
            </SheetTrigger>
            <SheetContent side="bottom">
                <SheetHeader>
                    <SheetTitle>Bottom Sheet</SheetTitle>
                </SheetHeader>
            </SheetContent>
        </Sheet>
    </div>
);

export const WithForm: Story = () => (
    <Sheet>
        <SheetTrigger asChild>
            <Button>Edit Profile</Button>
        </SheetTrigger>
        <SheetContent>
            <SheetHeader>
                <SheetTitle>Edit profile</SheetTitle>
                <SheetDescription>
                    Make changes to your profile here. Click save when you're done.
                </SheetDescription>
            </SheetHeader>
            <div className="grid gap-4 p-4">
                <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" defaultValue="John Doe" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="john@example.com" />
                </div>
            </div>
            <SheetFooter>
                <SheetClose asChild>
                    <Button variant="outline">Cancel</Button>
                </SheetClose>
                <Button type="submit">Save</Button>
            </SheetFooter>
        </SheetContent>
    </Sheet>
);
