import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteHeader } from "./site-header";

const meta = { title: "Layout/SiteHeader", component: SiteHeader, parameters: { layout: "fullscreen" } } satisfies Meta<typeof SiteHeader>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
