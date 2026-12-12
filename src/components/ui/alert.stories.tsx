import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./alert";

const meta = { title: "UI/Alert", component: Alert } satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Warning: Story = {
  args: {
    variant: "warning",
    children: (
      <>
        <AlertCircle />
        <div>
          <AlertTitle>Check the postcode</AlertTitle>
          <AlertDescription>That doesn&apos;t look like a UK postcode. Try something like “M1 1AE”.</AlertDescription>
        </div>
      </>
    ),
  },
};
export const Neutral: Story = {
  args: {
    children: (
      <>
        <AlertCircle />
        <div>
          <AlertTitle>No pharmacies open now within 1 mile of M1 1AE</AlertTitle>
          <AlertDescription>Turn off the filters or widen the distance to see more.</AlertDescription>
        </div>
      </>
    ),
  },
};
