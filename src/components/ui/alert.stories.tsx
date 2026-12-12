import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Alert } from "./alert";

const meta = { title: "UI/Alert", component: Alert } satisfies Meta<typeof Alert>;
export default meta;

export const InvalidPostcode: StoryObj<typeof meta> = {
  args: { children: "That doesn't look like a UK postcode. Try something like “M1 1AE” or “SW1A 1AA”." },
};
