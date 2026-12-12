import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchForm } from "./search-form";

const meta = { title: "Search/SearchForm", component: SearchForm } satisfies Meta<typeof SearchForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithPostcodeAndHoursFilter: Story = { args: { defaultValue: "M1 1AE", onlyWithHours: true } };
