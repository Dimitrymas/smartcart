import type { Story } from "@ladle/react";
import { Switch } from "./switch";
import { Label } from "./label";

export const Default: Story = () => <Switch />;

export const WithLabel: Story = () => (
    <div className="flex items-center gap-2">
        <Switch id="airplane-mode" />
        <Label htmlFor="airplane-mode">Airplane Mode</Label>
    </div>
);

export const States: Story = () => (
    <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
            <Switch id="unchecked" />
            <Label htmlFor="unchecked">Unchecked</Label>
        </div>
        <div className="flex items-center gap-2">
            <Switch id="checked" defaultChecked />
            <Label htmlFor="checked">Checked</Label>
        </div>
        <div className="flex items-center gap-2">
            <Switch id="disabled" disabled />
            <Label htmlFor="disabled">Disabled</Label>
        </div>
        <div className="flex items-center gap-2">
            <Switch id="disabled-checked" disabled defaultChecked />
            <Label htmlFor="disabled-checked">Disabled checked</Label>
        </div>
    </div>
);

export const SettingsExample: Story = () => (
    <div className="flex flex-col gap-4 max-w-sm">
        <div className="flex items-center justify-between">
            <Label htmlFor="notifications">Push notifications</Label>
            <Switch id="notifications" defaultChecked />
        </div>
        <div className="flex items-center justify-between">
            <Label htmlFor="marketing">Marketing emails</Label>
            <Switch id="marketing" />
        </div>
        <div className="flex items-center justify-between">
            <Label htmlFor="updates">Product updates</Label>
            <Switch id="updates" defaultChecked />
        </div>
    </div>
);
