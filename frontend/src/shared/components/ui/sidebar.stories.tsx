import type { Story } from "@ladle/react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "./sidebar";
import { HomeIcon, SettingsIcon, UsersIcon, FileIcon, HelpCircleIcon } from "lucide-react";

const menuItems = [
    { title: "Home", icon: HomeIcon },
    { title: "Users", icon: UsersIcon },
    { title: "Documents", icon: FileIcon },
    { title: "Settings", icon: SettingsIcon },
];

export const Default: Story = () => (
    <SidebarProvider>
        <div className="flex h-[400px] w-full">
            <Sidebar>
                <SidebarHeader className="border-b px-4 py-3">
                    <span className="font-semibold">My App</span>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Menu</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {menuItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton>
                                            <item.icon className="size-4" />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="border-t p-4">
                    <SidebarMenuButton>
                        <HelpCircleIcon className="size-4" />
                        <span>Help</span>
                    </SidebarMenuButton>
                </SidebarFooter>
            </Sidebar>
            <main className="flex-1 p-4">
                <SidebarTrigger />
                <h1 className="mt-4 text-xl font-bold">Main Content</h1>
            </main>
        </div>
    </SidebarProvider>
);

export const Collapsed: Story = () => (
    <SidebarProvider defaultOpen={false}>
        <div className="flex h-[400px] w-full">
            <Sidebar collapsible="icon">
                <SidebarHeader className="border-b px-4 py-3">
                    <span className="font-semibold">App</span>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {menuItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton tooltip={item.title}>
                                            <item.icon className="size-4" />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
            <main className="flex-1 p-4">
                <SidebarTrigger />
                <h1 className="mt-4 text-xl font-bold">Icon Collapsible Sidebar</h1>
            </main>
        </div>
    </SidebarProvider>
);
