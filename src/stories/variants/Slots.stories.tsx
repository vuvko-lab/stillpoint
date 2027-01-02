import type { Meta, StoryObj } from "@storybook/react";
import { SlotSheet } from "../../components/variants/SlotSheet";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { SLOTS } from "../../components/variants/registry";

const meta = {
  title: "Variants/Slots",
  component: SlotSheet,
  args: { kit: "now" },
  argTypes: {
    variant: { control: "select", options: Object.keys(SLOTS) },
    kit: { control: "select", options: KIT_IDS },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof SlotSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: { variant: "now" } };
export const Ticket: Story = { args: { variant: "ticket" } };
export const Bay: Story = { args: { variant: "bay" } };
export const Socket: Story = { args: { variant: "socket" } };
export const BayWithRepair: Story = { args: { variant: "bayrepair" } };
