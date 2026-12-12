import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Field, FieldList } from "./field-list";

const meta = { title: "UI/FieldList", component: FieldList } satisfies Meta<typeof FieldList>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: {
    children: (
      <>
        <Field label="Address">Unit 5, Piccadilly Station, Manchester, M1 2BN</Field>
        <Field label="Phone">01612 282059</Field>
      </>
    ),
  },
};
