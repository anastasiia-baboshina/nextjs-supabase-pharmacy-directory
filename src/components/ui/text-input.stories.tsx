import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextInput } from "./text-input";

const meta = { title: "UI/TextInput", component: TextInput, args: { placeholder: "Enter a postcode, e.g. M1 1AE" } } satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "M1 1AE" } };
