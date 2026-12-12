import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

const meta = { title: "UI/Card", component: Card } satisfies Meta<typeof Card>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: {
    className: "max-w-sm",
    children: (
      <>
        <CardHeader>
          <CardTitle>Boots</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">Unit 5, Piccadilly Station, Manchester</CardContent>
      </>
    ),
  },
};
