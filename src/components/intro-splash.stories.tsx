import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IntroSplash } from "./intro-splash";

/** Plays once on load (about 1.7 s). Use the Reload story button in the toolbar to see it again. */
const meta = { title: "Layout/IntroSplash", component: IntroSplash } satisfies Meta<typeof IntroSplash>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
