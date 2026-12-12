import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Hero } from "./hero";
import { SearchForm } from "./search-form";

const meta = {
  title: "Search/Hero",
  component: Hero,
  parameters: { layout: "padded" },
  args: { title: "Find a pharmacy near you", subtitle: "NHS community pharmacies across England, nearest first. Enter your postcode." },
} satisfies Meta<typeof Hero>;
export default meta;

export const WithSearch: StoryObj<typeof meta> = { args: { children: <SearchForm showFilters={false} /> } };
