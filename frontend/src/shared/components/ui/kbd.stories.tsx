import type { Story } from "@ladle/react";
import { Kbd, KbdGroup } from "./kbd";
import { CommandIcon } from "lucide-react";

export const Default: Story = () => <Kbd>K</Kbd>;

export const Combinations: Story = () => (
    <div className="flex flex-col gap-4">
        <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>C</Kbd>
        </KbdGroup>
        <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>P</Kbd>
        </KbdGroup>
        <KbdGroup>
            <Kbd>
                <CommandIcon />
            </Kbd>
            <Kbd>K</Kbd>
        </KbdGroup>
    </div>
);

export const InText: Story = () => (
    <p className="text-sm text-gray-600">
        Press <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> to save
    </p>
);

export const CommonShortcuts: Story = () => (
    <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
            <span>Copy</span>
            <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>C</Kbd>
            </KbdGroup>
        </div>
        <div className="flex items-center justify-between">
            <span>Paste</span>
            <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>V</Kbd>
            </KbdGroup>
        </div>
        <div className="flex items-center justify-between">
            <span>Undo</span>
            <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>Z</Kbd>
            </KbdGroup>
        </div>
    </div>
);
