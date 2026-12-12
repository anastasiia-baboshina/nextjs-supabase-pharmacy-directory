import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Pagination } from "./pagination";

const meta = {
  title: "Areas/Pagination",
  component: Pagination,
  args: { hrefFor: (n: number) => `/area/london/page/${n}`, totalPages: 36 },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = { args: { page: 1 } };
export const MiddlePage: Story = { args: { page: 12 } };
export const LastPage: Story = { args: { page: 36 } };
export const SinglePageRendersNothing: Story = { args: { page: 1, totalPages: 1 } };
