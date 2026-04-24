import type { Meta, StoryObj } from "@storybook/react";
import { PileBtn } from "../components/molecules/PileBtn";

const meta = {
  title: "Molecules/PileBtn",
  component: PileBtn,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof PileBtn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Draw: Story = {
  args: {
    count: 12,
    label: "Draw",
    icon: "🂠",
    tip: "Draw pile",
  },
};

export const Discard: Story = {
  args: {
    count: 3,
    label: "Discard",
    icon: "🗑",
    tip: "Discard pile",
  },
};

export const Empty: Story = {
  args: {
    count: 0,
    label: "Draw",
    icon: "🂠",
  },
};
