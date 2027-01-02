/**
 * One fixed moment of a run, shared by every variant so they can be compared:
 * cycle 2 of 5, the Mule at 3 of 8 repairs, Hale closing the Workshop next
 * cycle, and a card in hand that fits Corporate and the Docks.
 */

import { CREW, MKT, OPP } from "../../lib/game-data";
import type { Card, GlyphPart } from "../../lib/types";

export type SlotStatus = "open" | "target" | "taken" | "gated" | "closed";

export interface SlotSample {
  name: string;
  cost: GlyphPart[];
  reward: GlyphPart[];
  status: SlotStatus;
  /** Influence the slot asks for, when gated. */
  gate?: number;
  takenBy?: Card;
  /** The contract also counts a repair here. */
  site?: boolean;
}

export interface ZoneSample {
  id: string;
  label: string;
  /** Influence so far, and the next gate it opens. Only factions have it. */
  influence?: { value: number; next: number };
  slots: SlotSample[];
}

const byName = (pool: readonly Card[], name: string): Card =>
  pool.find((card) => card.name === name) ?? pool[0];

export const VOSS = byName(CREW, "Voss");
export const CHEN = byName(CREW, "Chen");

export const CORPORATE: ZoneSample = {
  id: "corp",
  label: "Corporate",
  influence: { value: 3, next: 5 },
  slots: [
    { name: "File for a Budget", cost: [], reward: [["M", 2]], status: "target", site: true },
    { name: "Research Contract", cost: [["T", 2]], reward: [["M", 2], ["A"]], status: "open" },
    { name: "Sponsorship", cost: [["M", 4]], reward: [["M", 6], ["T"]], status: "gated", gate: 5 },
  ],
};

export const WORKSHOP: ZoneSample = {
  id: "shop",
  label: "Workshop",
  slots: [
    { name: "Fabricate", cost: [["S", 3]], reward: [["P", 4]], status: "open" },
    { name: "Design", cost: [["P", 3]], reward: [["T", 2]], status: "open" },
  ],
};

export const OPEN_MARKET: ZoneSample = {
  id: "market",
  label: "Open Market",
  slots: [
    { name: "Browse", cost: [], reward: [["M", 3]], status: "taken", takenBy: CHEN },
    { name: "Bargain Bin", cost: [["M", 2]], reward: [["S", 3]], status: "open", site: true },
  ],
};

export const DOCKS: ZoneSample = {
  id: "docks",
  label: "Docks",
  slots: [
    { name: "Steady Work", cost: [["P"]], reward: [["V"]], status: "target" },
    { name: "Double Shift", cost: [["S", 2], ["P", 2]], reward: [["V", 2]], status: "target" },
  ],
};

/** Every state a slot can be in, in reading order. */
export const SLOT_STATES: { caption: string; zone: string; slot: SlotSample }[] = [
  { caption: "Open", zone: "corp", slot: { ...CORPORATE.slots[1] } },
  { caption: "Selected card fits", zone: "corp", slot: { ...CORPORATE.slots[1], status: "target" } },
  { caption: "Taken", zone: "corp", slot: { ...CORPORATE.slots[1], status: "taken", takenBy: VOSS } },
  { caption: "Also repairs", zone: "market", slot: OPEN_MARKET.slots[1] },
  { caption: "Needs influence", zone: "corp", slot: CORPORATE.slots[2] },
  { caption: "Closed by Hale", zone: "shop", slot: { ...WORKSHOP.slots[0], status: "closed" } },
];

export const HAND: Card[] = [
  VOSS,
  byName([...OPP, ...MKT], "Posted Bounty"),
  byName([...OPP, ...MKT], "Seek Opportunities"),
  byName([...OPP, ...MKT], "Station Automation"),
  byName([...OPP, ...MKT], "Shift Swap"),
].map((card, i) => ({ ...card, id: `hand-${i}-${card.id}` }));

/** What logging the hand now would give to spend. */
export const REQ_REACH = 3;

export const FOR_SALE: Card[] = [
  ...["Corporate Liaison", "Automation Relay", "Inventory Audit", "Trade Negotiation"].map((name) => byName(MKT, name)),
  { ...MKT[0], id: "reserve", name: "Supply Req.", zones: ["market", "corp"], rc: 2, disp: [], logE: [["R", 2]], ...{ tag: undefined } },
];

export const CONTRACT = { name: "Repair the Mule", target: 8, done: 3, cycle: 2, cycles: 5, pace: 2 };

export const HALE = { headline: "Workshop closes", zone: "shop", cycle: 3, callOff: 2, influence: 3 };
