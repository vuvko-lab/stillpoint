import type { Meta, StoryObj } from "@storybook/react";
import { CardArt } from "../components/atoms/CardArt";
import { CREW, OPP } from "../lib/game-data";
import { DEFAULT_PALETTE } from "../lib/colors";
import { DEFAULT_ZONE_COLORS } from "../stores/settings-store";

const meta = {
  title: "Atoms/CardArt",
  component: CardArt,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div
        style={{
          width: 190,
          height: 270,
          position: "relative",
          overflow: "hidden",
          borderRadius: 8,
          background: "#030230",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardArt>;

export default meta;
type Story = StoryObj<typeof meta>;

const voss = CREW.find((c) => c.id === "voss");
const chen = CREW.find((c) => c.id === "chen");
if (!voss || !chen) throw new Error("Storybook fixture: crew missing");

export const CrewVoss: Story = {
  args: {
    card: voss,
    palette: DEFAULT_PALETTE,
    zoneColors: DEFAULT_ZONE_COLORS,
  },
};

export const CrewChen: Story = {
  args: {
    card: chen,
    palette: DEFAULT_PALETTE,
    zoneColors: DEFAULT_ZONE_COLORS,
  },
};

export const Opportunity: Story = {
  args: {
    card: OPP[0],
    palette: DEFAULT_PALETTE,
    zoneColors: DEFAULT_ZONE_COLORS,
  },
};

export const MultiZoneOpp: Story = {
  args: {
    card: OPP.find((c) => c.zones.length > 1) ?? OPP[0],
    palette: DEFAULT_PALETTE,
    zoneColors: DEFAULT_ZONE_COLORS,
  },
};
