import type { Meta, StoryObj } from "@storybook/react";
import { ZoneSheet } from "../../components/variants/ZoneSheet";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { SLOTS, ZONE_BLOCKS } from "../../components/variants/registry";

const meta = {
  title: "Variants/Zone blocks",
  component: ZoneSheet,
  args: { kit: "now" },
  argTypes: {
    variant: { control: "select", options: Object.keys(ZONE_BLOCKS) },
    slot: { control: "select", options: Object.keys(SLOTS) },
    kit: { control: "select", options: KIT_IDS },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof ZoneSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: { variant: "now" } };
export const Spine: Story = { args: { variant: "spine" } };
export const Sign: Story = { args: { variant: "sign" } };
export const Building: Story = { args: { variant: "building" } };
export const SpineWithBays: Story = { args: { variant: "spine", slot: "bayrepair", title: { name: "Spine with bays", note: "Spine frame, Building slots, repair beside the reward." } } };
