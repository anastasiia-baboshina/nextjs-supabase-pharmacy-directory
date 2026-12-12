import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PharmacyMap } from "./pharmacy-map";

const meta = { title: "Pharmacy/PharmacyMap", component: PharmacyMap, parameters: { layout: "padded" } } satisfies Meta<typeof PharmacyMap>;
export default meta;

const point = { slug: "boots-fex27", name: "Boots", latitude: 53.477063, longitude: -2.229972 };
export const WithNearby: StoryObj<typeof meta> = {
  args: { point, nearby: [{ slug: "boots-fd532", name: "Boots (Piccadilly)", latitude: 53.4812, longitude: -2.2371 }, { slug: "superdrug-fxd87", name: "Superdrug", latitude: 53.4807, longitude: -2.2379 }] },
};
