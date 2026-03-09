import type { Story } from "@ladle/react";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "./drawer";
import { Button } from "./button";

export const Default: Story = () => (
    <Drawer>
        <DrawerTrigger asChild>
            <Button>Open Drawer</Button>
        </DrawerTrigger>
        <DrawerContent>
            <DrawerHeader>
                <DrawerTitle>Drawer Title</DrawerTitle>
                <DrawerDescription>This is a drawer description.</DrawerDescription>
            </DrawerHeader>
            <div className="p-4">
                <p className="text-sm text-gray-600">Drawer content goes here.</p>
            </div>
            <DrawerFooter>
                <Button>Submit</Button>
                <DrawerClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DrawerClose>
            </DrawerFooter>
        </DrawerContent>
    </Drawer>
);

export const FromRight: Story = () => (
    <Drawer direction="right">
        <DrawerTrigger asChild>
            <Button>Open from Right</Button>
        </DrawerTrigger>
        <DrawerContent>
            <DrawerHeader>
                <DrawerTitle>Settings</DrawerTitle>
                <DrawerDescription>Manage your preferences.</DrawerDescription>
            </DrawerHeader>
            <div className="p-4">
                <p className="text-sm text-gray-600">Settings content goes here.</p>
            </div>
        </DrawerContent>
    </Drawer>
);

export const FromLeft: Story = () => (
    <Drawer direction="left">
        <DrawerTrigger asChild>
            <Button>Open from Left</Button>
        </DrawerTrigger>
        <DrawerContent>
            <DrawerHeader>
                <DrawerTitle>Navigation</DrawerTitle>
                <DrawerDescription>Browse menu items.</DrawerDescription>
            </DrawerHeader>
            <div className="p-4">
                <p className="text-sm text-gray-600">Navigation content goes here.</p>
            </div>
        </DrawerContent>
    </Drawer>
);
