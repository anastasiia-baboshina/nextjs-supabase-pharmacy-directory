import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchForm } from "./search-form";

const meta = { title: "Search/SearchForm", component: SearchForm, parameters: { layout: "padded" } } satisfies Meta<typeof SearchForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithFilters: Story = { args: { defaultValue: "M1 1AE", openNow: true, radiusMiles: 3 } };
export const HomeVariantNoFilters: Story = { args: { showFilters: false } };
