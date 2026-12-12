import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pharmacyWithoutExtras, samplePharmacy } from "./fixtures";
import { PharmacyDetails } from "./pharmacy-details";

const meta = { title: "Pharmacy/PharmacyDetails", component: PharmacyDetails } satisfies Meta<typeof PharmacyDetails>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Complete: Story = { args: { pharmacy: samplePharmacy } };
export const MissingPhoneAndCoordinates: Story = { args: { pharmacy: pharmacyWithoutExtras } };
