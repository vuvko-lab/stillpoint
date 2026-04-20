import type { Meta, StoryObj } from "@storybook/react";
import { GateHex } from "../components/atoms/GateHex";

const meta = {
  title: "Atoms/GateHex",
  component: GateHex,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof GateHex>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { gate: "Corp 3" },
};

export const LocalGate: Story = {
  args: { gate: "Local 2" },
};

export const ExplorerGate: Story = {
  args: { gate: "Explorer 1" },
};

export const NoGate: Story = {
  args: { gate: null },
};
