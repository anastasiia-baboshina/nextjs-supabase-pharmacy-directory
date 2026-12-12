import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "./skeleton";

const meta = { title: "UI/Skeleton", component: Skeleton } satisfies Meta<typeof Skeleton>;
export default meta;

export const Line: StoryObj<typeof meta> = { args: { className: "h-5 w-64" } };
