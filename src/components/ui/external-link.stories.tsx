import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExternalLink } from "./external-link";

const meta = { title: "UI/ExternalLink", component: ExternalLink } satisfies Meta<typeof ExternalLink>;
export default meta;

export const Default: StoryObj<typeof meta> = { args: { href: "https://www.google.com/maps", children: "Google Maps" } };
