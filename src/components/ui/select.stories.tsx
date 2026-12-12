import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Select } from "./select";

const meta = { title: "UI/Select", component: Select } satisfies Meta<typeof Select>;
export default meta;

export const Radius: StoryObj<typeof meta> = {
  args: { defaultValue: "5", className: "w-32", children: [1, 3, 5, 10].map((m) => <option key={m} value={m}>{m} miles</option>) },
};
