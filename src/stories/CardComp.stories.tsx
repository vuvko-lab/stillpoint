import type { Meta, StoryObj } from "@storybook/react";
import { CardComp } from "../components/molecules/CardComp";
import { CREW, OPP } from "../lib/game-data";

const meta = {
  title: "Molecules/CardComp",
  component: CardComp,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof CardComp>;

export default meta;
type Story = StoryObj<typeof meta>;

const voss = CREW.find((c) => c.id === "voss");
const chen = CREW.find((c) => c.id === "chen");
const opportunist = OPP.find((c) => c.id === "opportunist");

export const CrewCard: Story = {
  args: {
    card: voss!,
    selected: false,
    peek: false,
  },
};

export const OppCard: Story = {
  args: {
    card: opportunist!,
    selected: false,
    peek: false,
  },
};

export const SelectedCard: Story = {
  args: {
    card: chen!,
    selected: true,
    peek: false,
  },
};

export const PeekMode: Story = {
  args: {
    card: voss!,
    selected: false,
    peek: true,
  },
};
