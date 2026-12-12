import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleWeeklyHours } from "./fixtures";
import { HoursTable } from "./hours-table";

const meta = { title: "Pharmacy/HoursTable", component: HoursTable } satisfies Meta<typeof HoursTable>;
export default meta;

export const Default: StoryObj<typeof meta> = { args: { weekly: sampleWeeklyHours } };
