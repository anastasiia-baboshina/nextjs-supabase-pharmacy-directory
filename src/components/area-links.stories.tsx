import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AreaLinks } from "./area-links";
import { sampleAreas } from "./fixtures";

const meta = { title: "Areas/AreaLinks", component: AreaLinks, parameters: { layout: "padded" }, args: { areas: sampleAreas } } satisfies Meta<typeof AreaLinks>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Grid: Story = { args: { layout: "grid" } };
export const Columns: Story = { args: { layout: "columns" } };
