import type { Meta, StoryObj } from "@storybook/react";
import { BoardMix } from "../../components/variants/BoardMix";
import { KitFonts } from "../../components/variants/KitFonts";
import { KIT_IDS } from "../../components/variants/kits";
import { AUDITORS, GOALS, MARKETS, MIXES, SLOTS, ZONE_BLOCKS } from "../../components/variants/registry";

const pickFrom = (all: object) => ({ control: "select" as const, options: Object.keys(all) });

const meta = {
  title: "Variants/Full board",
  component: BoardMix,
  parameters: { layout: "fullscreen" },
  argTypes: {
    kit: { control: "select", options: KIT_IDS },
    slot: pickFrom(SLOTS),
    zone: pickFrom(ZONE_BLOCKS),
    market: pickFrom(MARKETS),
    auditor: pickFrom(AUDITORS),
    goal: pickFrom(GOALS),
    pick: { table: { disable: true } },
  },
  decorators: [(Story) => (<><KitFonts /><Story /></>)],
} satisfies Meta<typeof BoardMix>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Current: Story = { args: MIXES.now.choice };
export const Hangar: Story = { args: MIXES.hangar.choice };
export const SurveyMap: Story = { args: MIXES.survey.choice };
export const ModelStation: Story = { args: MIXES.toybox.choice };
export const SpineWithBays: Story = { args: MIXES.spinebay.choice };
