import type { Story } from "@ladle/react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";

export const Default: Story = () => (
    <ResizablePanelGroup orientation="horizontal" className="max-w-md rounded-lg border">
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">One</span>
            </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">Two</span>
            </div>
        </ResizablePanel>
    </ResizablePanelGroup>
);

export const WithHandle: Story = () => (
    <ResizablePanelGroup orientation="horizontal" className="max-w-md rounded-lg border">
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">One</span>
            </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">Two</span>
            </div>
        </ResizablePanel>
    </ResizablePanelGroup>
);

export const Vertical: Story = () => (
    <ResizablePanelGroup orientation="vertical" className="max-w-md rounded-lg border">
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[100px] items-center justify-center p-6">
                <span className="font-semibold">Top</span>
            </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[100px] items-center justify-center p-6">
                <span className="font-semibold">Bottom</span>
            </div>
        </ResizablePanel>
    </ResizablePanelGroup>
);

export const ThreePanels: Story = () => (
    <ResizablePanelGroup orientation="horizontal" className="max-w-lg rounded-lg border">
        <ResizablePanel defaultSize={25}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">Sidebar</span>
            </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">Content</span>
            </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={25}>
            <div className="flex h-[200px] items-center justify-center p-6">
                <span className="font-semibold">Panel</span>
            </div>
        </ResizablePanel>
    </ResizablePanelGroup>
);
