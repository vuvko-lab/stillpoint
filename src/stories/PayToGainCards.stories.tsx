import type { Meta, StoryObj } from "@storybook/react";
import { CardComp } from "../components/molecules/CardComp";
import { CREW, MKT, newSupplyReq } from "../lib/game-data";
import { DEFAULT_ZONE_COLORS } from "../stores/settings-store";

const meta = {
  title: "Patterns/Pay → Gain cards",
  component: CardComp,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Cards whose dispatch effect uses the "Pay X → Gain Y" shape now share a unified treatment: the cost glyph sits on a red-tinted chip with a thin err-color border, the new IconArrow (Noun Project, Rainbow Designs, CC BY 3.0) acts as the separator, and the gain glyph keeps its plain rendering. Same chip + arrow appears on the compact MarketCardEntry rows in the right panel.',
      },
    },
  },
  tags: ["autodocs"],
  args: {
    zoneColors: DEFAULT_ZONE_COLORS,
    selected: false,
    peek: false,
  },
} satisfies Meta<typeof CardComp>;

export default meta;
type Story = StoryObj<typeof meta>;

const chen = CREW.find((c) => c.id === "chen")!;
const trade = MKT.find((c) => c.name === "Trade Negotiation")!;
const supplyReq = newSupplyReq("supply_req_demo");

export const Chen: Story = {
  args: { card: chen },
  parameters: {
    docs: {
      description: {
        story: "`dispatch: optional(guard(hasMoney(2), pipe(payMoney(2), draw(2))))` → DISP renders `M2 → D2`.",
      },
    },
  },
};

export const TradeNegotiation: Story = {
  args: { card: trade },
  parameters: {
    docs: {
      description: {
        story:
          "Trade Negotiation is a `pickOne` — multiple Pay→Gain branches in the dispatch label.",
      },
    },
  },
};

export const SupplyRequisition: Story = {
  args: { card: supplyReq },
  parameters: {
    docs: {
      description: {
        story:
          'Supply Req. uses a logPickOne so the player picks "+R 2" or "Burn → +1 Job Progress" at log time. Either branch matches the unified treatment.',
      },
    },
  },
};
