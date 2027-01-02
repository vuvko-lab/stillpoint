import type { Meta, StoryObj } from "@storybook/react";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { StyleSheet } from "../../components/variants/StyleSheet";

const meta = {
  title: "Variants/Style kits",
  component: StyleSheet,
  argTypes: { kit: { control: "select", options: KIT_IDS } },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof StyleSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TidiedCurrent: Story = { args: { kit: "now" } };
export const HullPlate: Story = { args: { kit: "plate" } };
export const Blueprint: Story = { args: { kit: "draft" } };
export const Capsule: Story = { args: { kit: "capsule" } };
export const GraphPaper: Story = { args: { kit: "grid" } };
export const CutSheet: Story = { args: { kit: "cut" } };
export const TitleBlock: Story = { args: { kit: "title" } };
export const Cyanotype: Story = { args: { kit: "cyano" } };
export const Projection: Story = { args: { kit: "glow" } };
