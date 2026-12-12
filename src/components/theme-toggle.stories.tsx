import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ThemeProvider } from "./theme-provider";
import { ThemeToggle } from "./theme-toggle";

const meta = { title: "Layout/ThemeToggle", component: ThemeToggle, decorators: [(Story) => <ThemeProvider><Story /></ThemeProvider>] } satisfies Meta<typeof ThemeToggle>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
