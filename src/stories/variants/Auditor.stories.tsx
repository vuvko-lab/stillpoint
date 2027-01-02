import type { Meta, StoryObj } from "@storybook/react";
import { AuditorSheet } from "../../components/variants/AuditorSheet";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { AUDITORS } from "../../components/variants/registry";

const meta = {
  title: "Variants/Auditor",
  component: AuditorSheet,
  args: { kit: "now" },
  argTypes: {
    variant: { control: "select", options: Object.keys(AUDITORS) },
    kit: { control: "select", options: KIT_IDS },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof AuditorSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: { variant: "now" } };
export const Intent: Story = { args: { variant: "intent" } };
export const Timeline: Story = { args: { variant: "timeline" } };
export const Notice: Story = { args: { variant: "notice" } };
