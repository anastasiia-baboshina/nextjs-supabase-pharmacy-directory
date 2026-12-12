import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Breadcrumbs } from "./breadcrumbs";

const meta = { title: "UI/Breadcrumbs", component: Breadcrumbs } satisfies Meta<typeof Breadcrumbs>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { items: [{ label: "Home", href: "/" }, { label: "Manchester", href: "/area/manchester" }] },
};
