import type { Story } from "@ladle/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Input } from "./input";
import { Label } from "./label";

export const Default: Story = () => (
    <Tabs defaultValue="account" className="w-[400px]">
        <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account">
            <Card>
                <CardHeader>
                    <CardTitle>Account</CardTitle>
                    <CardDescription>Make changes to your account here.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="space-y-1">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" defaultValue="John Doe" />
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="password">
            <Card>
                <CardHeader>
                    <CardTitle>Password</CardTitle>
                    <CardDescription>Change your password here.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="space-y-1">
                        <Label htmlFor="current">Current password</Label>
                        <Input id="current" type="password" />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="new">New password</Label>
                        <Input id="new" type="password" />
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>
);

export const SimpleTabs: Story = () => (
    <Tabs defaultValue="tab1">
        <TabsList>
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
            <TabsTrigger value="tab2">Tab 2</TabsTrigger>
            <TabsTrigger value="tab3">Tab 3</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">
            <p className="text-sm text-gray-600 p-4">Content for Tab 1</p>
        </TabsContent>
        <TabsContent value="tab2">
            <p className="text-sm text-gray-600 p-4">Content for Tab 2</p>
        </TabsContent>
        <TabsContent value="tab3">
            <p className="text-sm text-gray-600 p-4">Content for Tab 3</p>
        </TabsContent>
    </Tabs>
);

export const Disabled: Story = () => (
    <Tabs defaultValue="tab1">
        <TabsList>
            <TabsTrigger value="tab1">Active</TabsTrigger>
            <TabsTrigger value="tab2" disabled>
                Disabled
            </TabsTrigger>
            <TabsTrigger value="tab3">Another</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">
            <p className="text-sm text-gray-600 p-4">First tab content</p>
        </TabsContent>
        <TabsContent value="tab3">
            <p className="text-sm text-gray-600 p-4">Third tab content</p>
        </TabsContent>
    </Tabs>
);
