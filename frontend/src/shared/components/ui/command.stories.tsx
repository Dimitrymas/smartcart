import type { Story } from "@ladle/react";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "./command";
import { CalendarIcon, SettingsIcon, UserIcon, MailIcon, CreditCardIcon } from "lucide-react";

export const Default: Story = () => (
    <Command className="rounded-lg border shadow-md max-w-md">
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Suggestions">
                <CommandItem>
                    <CalendarIcon />
                    <span>Calendar</span>
                </CommandItem>
                <CommandItem>
                    <MailIcon />
                    <span>Mail</span>
                </CommandItem>
                <CommandItem>
                    <UserIcon />
                    <span>Profile</span>
                </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Settings">
                <CommandItem>
                    <SettingsIcon />
                    <span>Settings</span>
                    <CommandShortcut>Ctrl+,</CommandShortcut>
                </CommandItem>
                <CommandItem>
                    <CreditCardIcon />
                    <span>Billing</span>
                    <CommandShortcut>Ctrl+B</CommandShortcut>
                </CommandItem>
            </CommandGroup>
        </CommandList>
    </Command>
);

export const Simple: Story = () => (
    <Command className="rounded-lg border shadow-md max-w-md">
        <CommandInput placeholder="Search..." />
        <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
                <CommandItem>Item 1</CommandItem>
                <CommandItem>Item 2</CommandItem>
                <CommandItem>Item 3</CommandItem>
            </CommandGroup>
        </CommandList>
    </Command>
);
