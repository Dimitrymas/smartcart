import type { Story } from "@ladle/react";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuTrigger,
    ContextMenuCheckboxItem,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuLabel,
} from "./context-menu";
import { useState } from "react";

export const Default: Story = () => (
    <ContextMenu>
        <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
            Right click here
        </ContextMenuTrigger>
        <ContextMenuContent className="w-64">
            <ContextMenuItem>
                Back
                <ContextMenuShortcut>Ctrl+[</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>
                Forward
                <ContextMenuShortcut>Ctrl+]</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>
                Reload
                <ContextMenuShortcut>Ctrl+R</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem>
                Save As...
                <ContextMenuShortcut>Ctrl+S</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Print...</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
    </ContextMenu>
);

export const WithCheckboxes: Story = () => {
    const [showBookmarks, setShowBookmarks] = useState(true);
    const [showUrls, setShowUrls] = useState(false);

    return (
        <ContextMenu>
            <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
                Right click here
            </ContextMenuTrigger>
            <ContextMenuContent className="w-64">
                <ContextMenuLabel>Appearance</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuCheckboxItem checked={showBookmarks} onCheckedChange={setShowBookmarks}>
                    Show Bookmarks
                </ContextMenuCheckboxItem>
                <ContextMenuCheckboxItem checked={showUrls} onCheckedChange={setShowUrls}>
                    Show Full URLs
                </ContextMenuCheckboxItem>
            </ContextMenuContent>
        </ContextMenu>
    );
};

export const WithRadioGroup: Story = () => {
    const [person, setPerson] = useState("pedro");

    return (
        <ContextMenu>
            <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
                Right click here
            </ContextMenuTrigger>
            <ContextMenuContent className="w-64">
                <ContextMenuLabel>People</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
                    <ContextMenuRadioItem value="pedro">Pedro</ContextMenuRadioItem>
                    <ContextMenuRadioItem value="colm">Colm</ContextMenuRadioItem>
                </ContextMenuRadioGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
};
