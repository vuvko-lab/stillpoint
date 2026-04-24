import type { Meta, StoryObj } from "@storybook/react";
import { CardTooltip } from "../components/molecules/CardTooltip";
import { CREW, OPP } from "../lib/game-data";

const meta = {
  title: "Molecules/CardTooltip",
  component: CardTooltip,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320, padding: 12, background: "#11122b", borderRadius: 8 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

const voss = CREW.find((c) => c.id === "voss");
const chen = CREW.find((c) => c.id === "chen");
if (!voss || !chen) throw new Error("Storybook fixture: crew missing");
const opp = OPP[0];

export const Crew: Story = {
  args: { card: voss },
};

export const CrewWithLog: Story = {
  args: { card: chen },
};

export const Opportunity: Story = {
  args: { card: opp },
};
