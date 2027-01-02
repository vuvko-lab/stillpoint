import type { Meta, StoryObj } from "@storybook/react";
import { GoalSheet } from "../../components/variants/GoalSheet";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { GOALS } from "../../components/variants/registry";

const meta = {
  title: "Variants/Goal",
  component: GoalSheet,
  args: { kit: "now" },
  argTypes: {
    variant: { control: "select", options: Object.keys(GOALS) },
    kit: { control: "select", options: KIT_IDS },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof GoalSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: { variant: "now" } };
export const Sentence: Story = { args: { variant: "sentence" } };
export const Bar: Story = { args: { variant: "bar" } };
export const Countdown: Story = { args: { variant: "countdown" } };
