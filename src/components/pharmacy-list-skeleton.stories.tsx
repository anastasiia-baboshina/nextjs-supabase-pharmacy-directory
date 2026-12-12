import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PharmacyListSkeleton } from "./pharmacy-list-skeleton";

const meta = { title: "Pharmacy/PharmacyListSkeleton", component: PharmacyListSkeleton, parameters: { layout: "padded" } } satisfies Meta<typeof PharmacyListSkeleton>;
export default meta;

export const Loading: StoryObj<typeof meta> = { args: { count: 3 } };
