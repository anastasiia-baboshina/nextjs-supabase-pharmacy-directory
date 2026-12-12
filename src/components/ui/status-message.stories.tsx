import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";
import { StatusMessage } from "./status-message";

const meta = { title: "UI/StatusMessage", component: StatusMessage } satisfies Meta<typeof StatusMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = { args: { title: "Page not found", children: "This page doesn't exist or the pharmacy has been removed." } };
export const ErrorWithAction: Story = { args: { title: "Something went wrong", children: "The error has been reported.", action: <Button>Try again</Button> } };
