import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "./badge";

const meta = { title: "UI/Badge", component: Badge } satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = { args: { tone: "success", children: "Open now" } };
export const Quiet: Story = { args: { tone: "quiet", children: "Closed now" } };
export const Brand: Story = { args: { tone: "brand", children: "0.3 mi" } };
