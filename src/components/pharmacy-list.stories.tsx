import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pharmacyWithoutExtras, samplePharmacy } from "./fixtures";
import { PharmacyList } from "./pharmacy-list";

const meta = { title: "Pharmacy/PharmacyList", component: PharmacyList, parameters: { layout: "padded" } } satisfies Meta<typeof PharmacyList>;
export default meta;

export const SearchResults: StoryObj<typeof meta> = {
  args: {
    items: [
      { pharmacy: samplePharmacy, distanceMetres: 450, openNow: true },
      { pharmacy: { ...samplePharmacy, id: "3", name: "Superdrug Pharmacy", slug: "superdrug-fxd87" }, distanceMetres: 700, openNow: false },
      { pharmacy: pharmacyWithoutExtras, distanceMetres: 2400 },
    ],
  },
};
