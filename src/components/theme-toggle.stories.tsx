import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ThemeToggle } from "./theme-toggle";

const meta = { title: "Layout/ThemeToggle", component: ThemeToggle } satisfies Meta<typeof ThemeToggle>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
