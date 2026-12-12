import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pharmacyWithoutExtras, samplePharmacy } from "./fixtures";
import { PharmacyActions, PharmacyDetails } from "./pharmacy-details";

const meta = { title: "Pharmacy/PharmacyDetails", component: PharmacyDetails, parameters: { layout: "padded" } } satisfies Meta<typeof PharmacyDetails>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Complete: Story = { args: { pharmacy: samplePharmacy } };
export const MissingPhoneAndCoordinates: Story = { args: { pharmacy: pharmacyWithoutExtras } };
export const Actions: Story = { args: { pharmacy: samplePharmacy }, render: (args) => <PharmacyActions pharmacy={args.pharmacy} /> };
