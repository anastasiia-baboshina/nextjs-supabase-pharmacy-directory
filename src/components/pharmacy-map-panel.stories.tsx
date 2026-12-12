import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PharmacyMapPanel } from "./pharmacy-map-panel";

const meta = { title: "Pharmacy/PharmacyMapPanel", component: PharmacyMapPanel, parameters: { layout: "padded" } } satisfies Meta<typeof PharmacyMapPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

const point = { slug: "boots-fex27", name: "Boots", latitude: 53.477063, longitude: -2.229972 };
export const OpenStreetMap: Story = { args: { point, initial: "osm" } };
export const GoogleMaps: Story = { args: { point, initial: "google" } };
