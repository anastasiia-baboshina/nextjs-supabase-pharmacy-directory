import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Hero } from "./hero";
import { SearchForm } from "./search-form";

const meta = {
  title: "Search/Hero",
  component: Hero,
  args: { title: "Find a pharmacy near you", subtitle: "Search NHS community pharmacies in England by postcode, sorted by distance." },
} satisfies Meta<typeof Hero>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TextOnly: Story = {};
export const WithSearch: Story = { args: { children: <SearchForm /> } };
