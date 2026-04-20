import type { Meta, StoryObj } from "@storybook/react";
import { Diamond } from "../components/atoms/Diamond";

const meta = {
  title: "Atoms/Diamond",
  component: Diamond,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Diamond>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {
  args: { value: "2", size: 20 },
};

export const Medium: Story = {
  args: { value: "5", size: 28 },
};

export const Large: Story = {
  args: { value: "12", size: 36 },
};

export const WithColor: Story = {
  args: {
    value: "3",
    size: 28,
    bg: "#d45b5b",
    color: "#030230",
  },
};

export const Zero: Story = {
  args: { value: "0", size: 24 },
};
