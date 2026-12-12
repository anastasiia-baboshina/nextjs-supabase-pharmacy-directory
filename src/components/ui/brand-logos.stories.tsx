import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GoogleMapsLogo, OpenStreetMapLogo } from "./brand-logos";

const meta = { title: "UI/MapLogos", component: GoogleMapsLogo } satisfies Meta<typeof GoogleMapsLogo>;
export default meta;

export const Both: StoryObj<typeof meta> = {
  render: () => (
    <div className="flex gap-6">
      <GoogleMapsLogo className="size-12" />
      <OpenStreetMapLogo className="size-12" />
    </div>
  ),
};
