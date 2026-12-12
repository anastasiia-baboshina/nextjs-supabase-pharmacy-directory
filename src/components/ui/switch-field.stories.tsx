import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SwitchField } from "./switch-field";

const meta = { title: "UI/SwitchField", component: SwitchField, args: { label: "Open now" } } satisfies Meta<typeof SwitchField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultChecked: true } };
