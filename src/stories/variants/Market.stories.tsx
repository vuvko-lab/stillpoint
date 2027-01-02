import type { Meta, StoryObj } from "@storybook/react";
import { MarketSheet } from "../../components/variants/MarketSheet";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { MARKETS } from "../../components/variants/registry";

const meta = {
  title: "Variants/Cards for sale",
  component: MarketSheet,
  args: { kit: "now" },
  argTypes: {
    variant: { control: "select", options: Object.keys(MARKETS) },
    kit: { control: "select", options: KIT_IDS },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof MarketSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: { variant: "now" } };
export const Released: Story = { args: { variant: "released" } };
export const Shelf: Story = { args: { variant: "shelf" } };
export const Tabs: Story = { args: { variant: "tabs" } };
export const Manifest: Story = { args: { variant: "manifest" } };
