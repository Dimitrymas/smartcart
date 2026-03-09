import type { Story } from "@ladle/react";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from "./navigation-menu";

export const Default: Story = () => (
    <NavigationMenu>
        <NavigationMenuList>
            <NavigationMenuItem>
                <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
                <NavigationMenuContent>
                    <ul className="grid gap-3 p-4 md:w-[400px] lg:w-[500px] lg:grid-cols-2">
                        <li>
                            <NavigationMenuLink href="#">
                                <div className="font-medium">Introduction</div>
                                <p className="text-sm text-gray-500">
                                    Re-usable components built using Radix UI and Tailwind CSS.
                                </p>
                            </NavigationMenuLink>
                        </li>
                        <li>
                            <NavigationMenuLink href="#">
                                <div className="font-medium">Installation</div>
                                <p className="text-sm text-gray-500">
                                    How to install dependencies and structure your app.
                                </p>
                            </NavigationMenuLink>
                        </li>
                    </ul>
                </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
                <NavigationMenuTrigger>Components</NavigationMenuTrigger>
                <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:grid-cols-2">
                        <li>
                            <NavigationMenuLink href="#">Alert Dialog</NavigationMenuLink>
                        </li>
                        <li>
                            <NavigationMenuLink href="#">Hover Card</NavigationMenuLink>
                        </li>
                        <li>
                            <NavigationMenuLink href="#">Progress</NavigationMenuLink>
                        </li>
                        <li>
                            <NavigationMenuLink href="#">Scroll-area</NavigationMenuLink>
                        </li>
                    </ul>
                </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
                <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
                    Documentation
                </NavigationMenuLink>
            </NavigationMenuItem>
        </NavigationMenuList>
    </NavigationMenu>
);

export const Simple: Story = () => (
    <NavigationMenu>
        <NavigationMenuList>
            <NavigationMenuItem>
                <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
                    Home
                </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
                <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
                    About
                </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
                <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
                    Contact
                </NavigationMenuLink>
            </NavigationMenuItem>
        </NavigationMenuList>
    </NavigationMenu>
);
