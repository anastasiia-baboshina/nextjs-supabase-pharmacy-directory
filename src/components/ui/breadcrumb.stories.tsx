import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Breadcrumb } from "./breadcrumb";

const meta = { title: "UI/Breadcrumb", component: Breadcrumb } satisfies Meta<typeof Breadcrumb>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { items: [{ label: "Home", href: "/" }, { label: "Manchester", href: "/area/manchester" }, { label: "Boots" }] },
};
