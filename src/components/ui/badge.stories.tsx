import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "./badge";

const meta = { title: "UI/Badge", component: Badge, args: { children: "Open now" } } satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = { args: { variant: "success" } };
export const Muted: Story = { args: { variant: "muted", children: "Closed now" } };
export const Warning: Story = { args: { variant: "warning", children: "Hours may differ" } };
export const Default: Story = { args: { children: "Today" } };
export const Outline: Story = { args: { variant: "outline", children: "Opening hours listed" } };
