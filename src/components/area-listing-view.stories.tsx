import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pharmacyWithoutExtras, samplePharmacy } from "./fixtures";
import { AreaListingView } from "./area-listing-view";

const meta = { title: "Areas/AreaListingView", component: AreaListingView, parameters: { layout: "padded" } } satisfies Meta<typeof AreaListingView>;
export default meta;

export const SecondPage: StoryObj<typeof meta> = {
  args: {
    area: { slug: "manchester", name: "Manchester", pharmacyCount: 229 },
    listing: { items: [samplePharmacy, pharmacyWithoutExtras], total: 229, page: 2, pageSize: 30 },
  },
};
