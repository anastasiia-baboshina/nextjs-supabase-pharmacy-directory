import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pharmacyWithoutExtras, samplePharmacy } from "./fixtures";
import { PharmacyCard } from "./pharmacy-card";

const meta = {
  title: "Pharmacy/PharmacyCard",
  component: PharmacyCard,
  decorators: [(Story) => <ul><Story /></ul>],
  args: { pharmacy: samplePharmacy },
} satisfies Meta<typeof PharmacyCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OpenNow: Story = { args: { distanceMetres: 520, openNow: true } };
export const ClosedNow: Story = { args: { distanceMetres: 1900, openNow: false } };
export const InAreaListing: Story = { args: {} }; // no distance, no open/closed badge
export const NoPhoneNoHours: Story = { args: { pharmacy: pharmacyWithoutExtras, distanceMetres: 3200 } };
