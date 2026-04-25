import type { Meta, StoryObj } from "@storybook/react";
import { SlotNode } from "../components/molecules/SlotNode";
import { ZONES, CREW } from "../lib/game-data";
import { initState } from "../lib/game-logic";
import { DEFAULT_ZONE_COLORS } from "../stores/settings-store";

const meta = {
  title: "Molecules/SlotNode",
  component: SlotNode,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Map-view slot. Renders a cost/reward split, a gate hex when the slot requires a faction threshold, and falls back to Locked / Event-Locked variants when the cycle or an event restricts access.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof SlotNode>;

export default meta;
type Story = StoryObj<typeof meta>;

const corpZone = ZONES.find((z) => z.id === "corp");
const marketZone = ZONES.find((z) => z.id === "market");
const shopZone = ZONES.find((z) => z.id === "shop");
const localZone = ZONES.find((z) => z.id === "local");
if (!corpZone || !marketZone || !shopZone || !localZone) {
  throw new Error("Storybook fixture: zones missing from ZONES");
}

const corpFree = corpZone.slots[0]; // "File for a Budget" — reward only
const corpGated = corpZone.slots[1]; // "Research Contract" — 2T + Corp≥2
const marketCost = marketZone.slots[1]; // "Bargain Bin" — pay 2 M
const shopCost = shopZone.slots[0]; // "Fabricate" — pay 3 S, crew-only
const localReward = localZone.slots[0]; // "Community Aid" — free reward

const baseState = initState("story");
const dispatchState = { ...baseState, cycle: 1, phase: "dispatch" as const };

const vossCard = CREW.find((c) => c.id === "voss");
const chenCard = CREW.find((c) => c.id === "chen");
if (!vossCard || !chenCard) throw new Error("Storybook fixture: crew missing");

export const Default: Story = {
  args: {
    zone: corpZone,
    slotIdx: 0,
    slot: corpFree,
    state: dispatchState,
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.corp,
    onPlace: () => {},
  },
};

export const WithCost: Story = {
  args: {
    zone: marketZone,
    slotIdx: 1,
    slot: marketCost,
    state: { ...dispatchState, credits: 5 },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.market,
    onPlace: () => {},
  },
};

export const Occupied: Story = {
  args: {
    zone: corpZone,
    slotIdx: 0,
    slot: corpFree,
    state: {
      ...dispatchState,
      usedSlots: { "corp:0": "Voss" },
    },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.corp,
    onPlace: () => {},
  },
};

export const GatedLocked: Story = {
  args: {
    zone: corpZone,
    slotIdx: 1,
    slot: corpGated,
    state: { ...dispatchState, corpInf: 0, tech: 0 },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.corp,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "Gate hex shown; slot.check(state) fails because corpInf < 2 and the player can't pay 2 Tech.",
      },
    },
  },
};

export const GatedAccessible: Story = {
  args: {
    zone: corpZone,
    slotIdx: 1,
    slot: corpGated,
    state: { ...dispatchState, corpInf: 3, tech: 3 },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.corp,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "Same gated slot as GatedLocked, but the player now has enough Corp influence and Tech to satisfy the check.",
      },
    },
  },
};

export const EventLocked: Story = {
  args: {
    zone: marketZone,
    slotIdx: 1,
    slot: marketCost,
    state: {
      ...dispatchState,
      lockedSlots: { "market:1": "Audit" },
    },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.market,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "Slot is temporarily locked by a narrative event until the next sync. The event's label (here 'Audit') is shown inline.",
      },
    },
  },
};

export const ExtraEventCost: Story = {
  args: {
    zone: marketZone,
    slotIdx: 1,
    slot: marketCost,
    state: {
      ...dispatchState,
      credits: 10,
      zoneExtraCosts: {
        market: { label: "1 M", creditCost: 1 },
      },
    },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.market,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "A narrative event added a surcharge to every slot in this zone. The extra cost chip renders next to the base cost.",
      },
    },
  },
};

export const TutorialLocked: Story = {
  args: {
    zone: corpZone,
    slotIdx: 0,
    slot: corpFree,
    state: { ...baseState, cycle: 0, phase: "tutorial" },
    sel: null,
    zoneColor: DEFAULT_ZONE_COLORS.corp,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "Cycle 0 hides faction zones and the Docks behind a padlock — Corporate permissions are still configuring.",
      },
    },
  },
};

export const TutorialTarget: Story = {
  args: {
    zone: shopZone,
    slotIdx: 0,
    slot: shopCost,
    state: { ...baseState, cycle: 0, phase: "tutorial", scrap: 3 },
    sel: vossCard,
    zoneColor: DEFAULT_ZONE_COLORS.shop,
    onPlace: () => {},
    tutTarget: true,
  },
  parameters: {
    docs: {
      description: {
        story: "Tutorial spotlight: Workshop slot is highlighted as the placement target for Voss.",
      },
    },
  },
};

export const SelectedCompatible: Story = {
  args: {
    zone: localZone,
    slotIdx: 0,
    slot: localReward,
    state: { ...dispatchState, localInf: 2 },
    sel: chenCard,
    zoneColor: DEFAULT_ZONE_COLORS.local,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "A card is selected and this zone is in its allowed list — the slot highlights and glows.",
      },
    },
  },
};

export const SelectedIncompatible: Story = {
  args: {
    zone: marketZone,
    slotIdx: 0,
    slot: marketZone.slots[0],
    state: dispatchState,
    sel: { ...vossCard, zones: ["shop"] },
    zoneColor: DEFAULT_ZONE_COLORS.market,
    onPlace: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: "A card is selected but its zone list doesn't include this zone — the slot dims to ~25% opacity.",
      },
    },
  },
};
