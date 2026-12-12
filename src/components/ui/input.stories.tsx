import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./input";

const meta = { title: "UI/Input", component: Input, args: { placeholder: "Your postcode, e.g. M1 1AE" } } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "M1 1AE" } };
export const Disabled: Story = { args: { disabled: true } };
