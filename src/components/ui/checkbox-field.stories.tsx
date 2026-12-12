import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckboxField } from "./checkbox-field";

const meta = { title: "UI/CheckboxField", component: CheckboxField, args: { label: "Only pharmacies with opening hours" } } satisfies Meta<typeof CheckboxField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
