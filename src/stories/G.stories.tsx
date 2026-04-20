import type { Meta, StoryObj } from "@storybook/react";
import { G } from "../components/atoms/G";

const meta = {
  title: "Atoms/G",
  component: G,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof G>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scrap: Story = {
  args: { t: "S", n: 5 },
};

export const Parts: Story = {
  args: { t: "P", n: 3 },
};

export const Credits: Story = {
  args: { t: "M", n: 8 },
};

export const Requisition: Story = {
  args: { t: "R", n: 2 },
};

export const NoQuantity: Story = {
  args: { t: "S" },
};

export const LargeSize: Story = {
  args: { t: "P", n: 4, size: "1.8em" },
};
