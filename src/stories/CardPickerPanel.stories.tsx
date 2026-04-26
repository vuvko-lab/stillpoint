import type { Meta, StoryObj } from "@storybook/react";
import { CardPickerPanel } from "../components/organisms/CardPickerPanel";
import { CREW, MKT, OPP } from "../lib/game-data";
import { DEFAULT_ZONE_COLORS } from "../stores/settings-store";
import type { GlyphPart } from "../lib/types";

const meta = {
  title: "Organisms/CardPickerPanel",
  component: CardPickerPanel,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Shared card-pick panel used by every pendingDispatch flow that asks the player to choose one or more cards (discard, cycle, burn, future multi-pick). The effect glyph row at the top reminds the player what they're spending picks on. The panel can be minimised to a bottom bar so the board / hand stay visible.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    zoneColors: DEFAULT_ZONE_COLORS,
    onConfirm: () => {},
    onCancel: () => {},
  },
} satisfies Meta<typeof CardPickerPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const handLike = [
  CREW.find((c) => c.id === "voss")!,
  CREW.find((c) => c.id === "chen")!,
  ...OPP.slice(0, 3),
];

const burnable = [...handLike, ...MKT.slice(0, 4)].filter(
  (c) => c.type !== "CREW",
);

const discardEffect: GlyphPart[] = [["Z"], " ", "Choose a card to discard"];
const cycleEffect: GlyphPart[] = [
  ["W"],
  " ",
  "Discard 1, draw 1",
];
const burnEffect: GlyphPart[] = [["X"], " ", "Burn 2 cards from collection"];

export const DiscardOne: Story = {
  args: {
    title: "Community Aid (Discard)",
    effect: discardEffect,
    cards: handLike,
    maxSelect: 1,
    minSelect: 1,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Single-select. Clicking any card immediately confirms the pick. This is the shape used by Community Aid, where the player pays one hand card to gain the slot reward.",
      },
    },
  },
};

export const CycleOne: Story = {
  args: {
    title: "Field Research (Cycle)",
    effect: cycleEffect,
    cards: handLike.filter((c) => c.type !== "CREW"),
    maxSelect: 1,
    minSelect: 1,
  },
};

export const BurnTwo: Story = {
  args: {
    title: "Deep Analysis (Burn)",
    effect: burnEffect,
    cards: burnable,
    maxSelect: 2,
    minSelect: 2,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Multi-select (`maxSelect: 2`, `minSelect: 2`). The Confirm button stays disabled until exactly two cards are picked. Clicking a third card replaces the oldest selection so the player can keep poking around.",
      },
    },
  },
};

export const PickUpToThree: Story = {
  args: {
    title: "Audit Defence",
    effect: [["X"], " ", "Burn up to 3 cards"],
    cards: burnable,
    maxSelect: 3,
    minSelect: 1,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`minSelect: 1, maxSelect: 3`. Player can confirm any time after the first pick.",
      },
    },
  },
};

export const Empty: Story = {
  args: {
    title: "Burn",
    effect: burnEffect,
    cards: [],
  },
  parameters: {
    docs: {
      description: {
        story: "Empty pool — the panel renders the no-eligible-cards message.",
      },
    },
  },
};
