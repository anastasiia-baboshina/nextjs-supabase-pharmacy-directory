import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

const meta = { title: "UI/Select", component: Select } satisfies Meta<typeof Select>;
export default meta;

export const Radius: StoryObj<typeof meta> = {
  render: () => (
    <Select defaultValue="5">
      <SelectTrigger className="w-36" aria-label="Distance">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[1, 3, 5, 10].map((m) => (
          <SelectItem key={m} value={String(m)}>
            {m} {m === 1 ? "mile" : "miles"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};
