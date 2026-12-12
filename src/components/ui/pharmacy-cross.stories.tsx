import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PharmacyCross } from "./pharmacy-cross";

const meta = { title: "UI/PharmacyCross", component: PharmacyCross, args: { className: "size-16" } } satisfies Meta<typeof PharmacyCross>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = { args: { lit: true } };
export const Closed: Story = { args: { lit: false } };

import { PharmacyLogo } from "./pharmacy-cross";
export const Logo: StoryObj = { render: () => <PharmacyLogo className="size-16" /> };
