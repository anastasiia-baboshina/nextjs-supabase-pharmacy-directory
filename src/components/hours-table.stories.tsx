import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleWeeklyHours } from "./fixtures";
import { HoursTable } from "./hours-table";

const meta = { title: "Pharmacy/HoursTable", component: HoursTable, parameters: { layout: "padded" } } satisfies Meta<typeof HoursTable>;
export default meta;

export const TodayIsWednesday: StoryObj<typeof meta> = { args: { weekly: sampleWeeklyHours, today: "Wednesday" } };
export const TodayIsSunday: StoryObj<typeof meta> = { args: { weekly: sampleWeeklyHours, today: "Sunday" } };
