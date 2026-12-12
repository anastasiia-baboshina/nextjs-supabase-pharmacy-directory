import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ThemeProvider } from "./theme-provider";
import { SiteHeader } from "./site-header";

const meta = { title: "Layout/SiteHeader", component: SiteHeader, decorators: [(Story) => <ThemeProvider><Story /></ThemeProvider>] } satisfies Meta<typeof SiteHeader>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
