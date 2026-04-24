import type { Meta, StoryObj } from "@storybook/react";
import { SlotNode } from "../components/molecules/SlotNode";
import { ZONES } from "../lib/game-data";
import { initState } from "../lib/game-logic";

const meta = {
  title: "Molecules/SlotNode",
  component: SlotNode,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof SlotNode>;

export default meta;
type Story = StoryObj<typeof meta>;

const corpZone = ZONES.find((z) => z.id === "corp");
if (!corpZone) throw new Error("Storybook fixture: corp zone missing from ZONES");
const slot = corpZone.slots[0];
const baseState = initState("story");

export const Default: Story = {
  args: {
    zone: corpZone,
    slotIdx: 0,
    slot,
    state: { ...baseState, cycle: 1, phase: "dispatch", usedSlots: {} },
    sel: null,
    zoneColor: "#d7ac61",
    onPlace: () => {},
  },
};

export const Tutorial: Story = {
  args: {
    zone: corpZone,
    slotIdx: 0,
    slot,
    state: { ...baseState, cycle: 0, phase: "tutorial", usedSlots: {} },
    sel: null,
    zoneColor: "#d7ac61",
    onPlace: () => {},
    tutTarget: true,
  },
};
