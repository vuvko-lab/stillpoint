import type { Meta, StoryObj } from "@storybook/react";
import { SquareTracker } from "../components/molecules/SquareTracker";

const meta = {
  title: "Molecules/SquareTracker",
  component: SquareTracker,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof SquareTracker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Actions: Story = {
  args: {
    count: 2,
    max: 3,
    fillDirection: "left-to-right",
    filledColor: "#47d5a6",
    emptyColor: "#11122b",
    borderColor: "#47d5a6",
  },
};

export const Strikes: Story = {
  args: {
    count: 1,
    max: 3,
    fillDirection: "right-to-left",
    filledColor: "#d45b5b",
    emptyColor: "#11122b",
    borderColor: "#d45b5b",
  },
};

export const FullCapacity: Story = {
  args: {
    count: 5,
    max: 5,
    fillDirection: "left-to-right",
    filledColor: "#ade2ff",
    emptyColor: "#030230",
    borderColor: "#ade2ff",
    size: 18,
  },
};
