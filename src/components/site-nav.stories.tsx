import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteNav } from "./site-nav";

const meta = { title: "Layout/SiteNav", component: SiteNav } satisfies Meta<typeof SiteNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SearchActive: Story = { args: { pathname: "/search" } };
export const AreasActive: Story = { args: { pathname: "/areas" } };
