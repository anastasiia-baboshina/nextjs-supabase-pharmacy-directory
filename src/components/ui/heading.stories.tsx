import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PageTitle, SectionTitle } from "./heading";

const meta = { title: "UI/Headings", component: PageTitle, args: { children: "Pharmacies in Manchester" } } satisfies Meta<typeof PageTitle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Page: Story = {};
export const Section: Story = { render: () => <SectionTitle>Opening hours</SectionTitle> };
