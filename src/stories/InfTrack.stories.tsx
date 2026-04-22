import type { Meta, StoryObj } from "@storybook/react";
import { InfTrack } from "../components/molecules/InfTrack";

const meta = {
  title: "Molecules/InfTrack",
  component: InfTrack,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof InfTrack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Zero: Story = {
  args: { label: "Corporate", value: 0, max: 20, gate: 5, color: "#d7ac61", color0: "#a87a2a" },
};

export const One: Story = {
  args: { label: "Local", value: 1, max: 20, gate: 5, color: "#47d5a6", color0: "#22946e" },
};

export const Two: Story = {
  args: { label: "Explorer", value: 2, max: 20, gate: 5, color: "#a86dd9", color0: "#6b3fa0" },
};

export const Three: Story = {
  args: { label: "Corporate", value: 3, max: 20, gate: 5, color: "#d7ac61", color0: "#a87a2a" },
};

export const Four: Story = {
  args: { label: "Local", value: 4, max: 20, gate: 5, color: "#47d5a6", color0: "#22946e" },
};

export const Five: Story = {
  args: { label: "Explorer", value: 5, max: 20, gate: 5, color: "#a86dd9", color0: "#6b3fa0" },
};

export const AboveGate: Story = {
  args: { label: "Corporate", value: 8, max: 20, gate: 5, color: "#d7ac61", color0: "#a87a2a" },
};

export const Maxed: Story = {
  args: { label: "Corporate", value: 20, max: 20, gate: 5, color: "#d7ac61", color0: "#a87a2a" },
};

export const HigherGate: Story = {
  args: { label: "Explorer", value: 6, max: 20, gate: 10, color: "#a86dd9", color0: "#6b3fa0" },
};
