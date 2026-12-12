import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AreaExplorer } from "./area-explorer";

/** Needs the /api/pharmacies/in-bounds endpoint, so run it next to the dev server (pins stay empty in plain Storybook). */
const meta = { title: "Areas/AreaExplorer", component: AreaExplorer, parameters: { layout: "padded" } } satisfies Meta<typeof AreaExplorer>;
export default meta;

export const Manchester: StoryObj<typeof meta> = {
  args: { areaName: "Manchester", initialBounds: { south: 53.465, west: -2.27, north: 53.495, east: -2.21 } },
};
