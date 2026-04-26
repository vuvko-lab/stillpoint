import type { Meta, StoryObj } from "@storybook/react";
import { CardPileBtn } from "../components/molecules/CardPileBtn";

const meta = {
  title: "Molecules/CardPileBtn",
  component: CardPileBtn,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof CardPileBtn>;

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
