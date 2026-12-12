import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Navigation, Phone } from "lucide-react";
import { Button } from "./button";

const meta = { title: "UI/Button", component: Button, args: { children: "Find pharmacies" } } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: "outline", children: "Try again" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Link: Story = { args: { variant: "link" } };
export const Small: Story = { args: { size: "sm", variant: "outline", children: <><Phone /> Call</> } };
export const Large: Story = { args: { size: "lg", children: <><Navigation /> Directions</> } };
export const Disabled: Story = { args: { disabled: true } };
