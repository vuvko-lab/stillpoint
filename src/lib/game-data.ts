/**
 * Static game data: keywords, cards, zones, narratives.
 *
 * Cards and zone slots are authored through the builders in
 * [./card-builder.ts](./card-builder.ts), which fold the `Effect` atoms
 * from [./effects.ts](./effects.ts) into the byte-compatible `Card` /
 * `Slot` shapes the rest of the codebase already consumes. Colors
 * referenced from [./colors.ts](./colors.ts) are captured at module load
 * time into plain strings — the Config panel's palette preset switch
 * does NOT recolor this data (accents are semantic, not theming).
 */

import { C, FC, FC0, RC } from "./colors";
import type { ResourceKey } from "./colors";
import { newCard, newSlot } from "./card-builder";
import {
  addActions,
  addInf,
  addMoney,
  addParts,
  addReq,
  addScrap,
  addTech,
  burn,
  cycle,
  draw,
  guard,
  hasInf,
  hasMoney,
  hasParts,
  hasScrap,
  hasTech,
  noop,
  optional,
  payMoney,
  payParts,
  payScrap,
  payTech,
  pickOne,
  pipe,
} from "./effects";
import type { ActionIcon, ActionKey, Card, Keyword, Zone } from "./types";

/** Short resource-letter tooltips shown by the `G` atom. */
export const RDESC: Partial<Record<ResourceKey, string>> = {
  S: "Scrap — Common salvage material. Gathered from locals and connections.",
  P: "Parts — Refined components. Fabricated from Scrap at the Workshop.",
  T: "Tech — Rare advanced components. Source: Premium Stock, Explorers.",
  M: "Money — Station currency. Earned from Corporate. Pays overhead at sync.",
};

/** Long-form resource labels shown inside glyph popovers. */
export const RNAME_FULL: Partial<Record<ResourceKey, string>> = {
  S: "Scrap",
  P: "Parts",
  T: "Tech",
  M: "Money",
};

/** Action-icon map keyed by the `ActionKey` used inside glyph tuples. */
export const ACT_ICONS: Record<ActionKey, ActionIcon> = {
  D: {
    icon: "■",
    color: C.ok1,
    label: "Draw",
    desc: "Draw cards from draw pile into your hand.",
  },
  X: {
    icon: "▼",
    color: C.err1,
    label: "Burn",
    desc: "Remove a card from your deck permanently. Thins your deck.",
  },
  W: {
    icon: "♻",
    color: "#a86dd9",
    label: "Cycle",
    desc: "Discard a card then draw a replacement. Filters your hand.",
  },
  A: {
    icon: "★",
    color: C.ok1,
    label: "+Action",
    desc: "Gain an extra dispatch action this cycle.",
  },
  V: {
    icon: "▶",
    color: "#d45b5b",
    label: "Progress",
    desc: "Dock job progress. Reach the target before sync to avoid a strike.",
  },
};

/** Keyword tooltips used by the `KeyTip` atom. */
export const KEYWORDS: Record<string, Keyword> = {
  Dispatch: {
    title: "Dispatch",
    color: C.pri,
    desc: "Place a card at a zone slot. Uses 1 action. The card's dispatch effect triggers, then it goes to discard.",
  },
  Log: {
    title: "Log",
    color: C.pri,
    desc: "End your dispatch phase. All remaining hand cards trigger their Log effects and earn Req.",
  },
  Req: {
    title: "Requisition (Req)",
    color: "#6b8cff",
    desc: "Per-cycle currency earned from zone slots and logging. Spend on market cards, dock progress, or faction influence. Resets each cycle.",
  },
  Overhead: {
    title: "Overhead",
    color: C.warn1,
    desc: "Total maintenance cost of all your cards. Paid in Money at each sync (every 5 cycles). Can't pay = lose Corporate influence.",
  },
  Sync: {
    title: "Sync Audit",
    color: C.warn1,
    desc: "Happens every 5 cycles. Dock job deadline, overhead payment, and Corporate review. Miss the dock target = STRIKE.",
  },
  Strike: {
    title: "Strike",
    color: C.err1,
    desc: "Penalty for missing dock deadlines or unpaid overhead. 3 strikes = contract terminated. Game over.",
  },
  Scrap: {
    title: "Scrap (S)",
    color: C.ok1,
    desc: "Common resource. Gathered from salvage and local contacts. Used to fabricate Parts or traded for Money.",
  },
  Parts: {
    title: "Parts (P)",
    color: C.info1,
    desc: "Refined components. Made from Scrap at the Workshop. Used for dock repairs and Connections.",
  },
  Tech: {
    title: "Tech (T)",
    color: C.pri,
    desc: "Rare advanced components. Source: Premium Stock, Explorers. Sink: gated faction slots.",
  },
  Money: {
    title: "Money (M)",
    color: C.warn1,
    desc: "Station currency. Earned from Corporate and trade. Pays overhead at sync. Also buys Premium Stock.",
  },
  Crew: {
    title: "Crew Card",
    color: C.pri,
    desc: "Permanent card. Always returns to hand at start of each cycle. Has a dispatch bonus and log effect.",
  },
  Influence: {
    title: "Faction Influence",
    color: "#9b6dd7",
    desc: "Reputation with a faction (0-5). Earned by dispatching to faction zones. Unlocks gated slots at level 5.",
  },
  Progress: {
    title: "Dock Progress",
    color: C.err1,
    desc: "Work toward the current dock job target. Earned at the Docks zone. Must reach the target before sync or get a strike.",
  },
};

/** Permanent crew roster — always in hand at start of each cycle. */
export const CREW: Card[] = [
  newCard({
    id: "voss",
    type: "CREW",
    name: "Voss",
    title: "Chief Mechanic",
    zones: ["market", "local", "shop", "docks"],
    oh: 5,
    accent: C.info1,
    dispatch: addParts(1),
    log: pipe(addScrap(1), addReq(1)),
    tip: "Crew. Reliable mechanic. Dispatch for Parts, Log for Scrap + Req.",
  }),
  newCard({
    id: "chen",
    type: "CREW",
    name: "Chen",
    title: "Maintenance Lead",
    zones: ["market", "connect", "corp", "local", "explore", "shop", "docks"],
    oh: 5,
    accent: C.ok1,
    dispatch: optional(
      guard(hasMoney(2), pipe(payMoney(2), draw(1)), { gateLabel: "2 M" }),
    ),
    disp: ["Pay 2", ["M"], "→ Draw 1"],
    log: addReq(2),
    tip: "Crew. Goes anywhere. Optionally spend 2M to draw 1 card, or just Log for 2 Req.",
  }),
];

const volunteerStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Settlement Volunteer",
    zones: ["market", "local", "docks"],
    oh: 1,
    accent: C.warn1,
    dispatch: noop(),
    disp: ["—"],
    log: addInf("localInf", 1),
    tip: "Starter. No dispatch bonus. Log grants Local influence.",
  });

const automationStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Station Automation",
    zones: ["market", "connect", "docks"],
    oh: 1,
    accent: C.dim,
    dispatch: noop(),
    disp: ["—"],
    log: addReq(1),
    tip: "Starter. No dispatch bonus. Log for 1 Req only.",
  });

const routineStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Routine Dispatch",
    zones: ["market", "connect", "corp"],
    oh: 1,
    accent: C.warn1,
    dispatch: noop(),
    disp: ["—"],
    log: addReq(2),
    tip: "Starter. No dispatch bonus. Log for 2 Req — your best Req starter.",
  });

/** Starter opportunity deck. */
export const OPP: Card[] = [
  volunteerStarter("vol1"),
  volunteerStarter("vol2"),
  automationStarter("au1"),
  automationStarter("au2"),
  routineStarter("di1"),
  routineStarter("di2"),
];

/** Market row — cards the player can buy into the reserve. */
export const MKT: Card[] = [
  newCard({
    id: "m_bounty",
    type: "OPP",
    name: "Posted Bounty",
    zones: ["market", "docks"],
    oh: 2,
    rc: 2,
    accent: C.warn1,
    dispatch: addScrap(1),
    log: addReq(1),
    tip: "Cheap. Dispatch for Scrap, Log for 1 Req. Overhead: 2M/sync.",
  }),
  newCard({
    id: "m_shift",
    type: "OPP",
    name: "Shift Swap",
    zones: ["connect", "corp", "docks"],
    oh: 2,
    rc: 2,
    accent: C.warn1,
    dispatch: addMoney(1),
    log: addReq(2),
    tip: "Cheap. Dispatch for Money, Log for 2 Req. Access Corp zone.",
  }),
  newCard({
    id: "m_supplier",
    type: "OPP",
    name: "Local Supplier",
    zones: ["local", "market", "docks"],
    oh: 2,
    rc: 2,
    accent: C.ok1,
    dispatch: addParts(1),
    log: addInf("localInf", 1),
    tip: "Cheap. Dispatch for Parts, Log for Local influence. No Req.",
  }),
  newCard({
    id: "m_trade",
    type: "OPP",
    name: "Trade Negotiation",
    zones: ["market", "corp", "docks"],
    oh: 3,
    rc: 3,
    accent: C.warn1,
    dispatch: pickOne([
      {
        label: ["2", ["S"], " → 4", ["M"]],
        check: hasScrap(2),
        effect: pipe(payScrap(2), addMoney(4)),
      },
      {
        label: ["2", ["M"], " → 3", ["S"]],
        check: hasMoney(2),
        effect: pipe(payMoney(2), addScrap(3)),
      },
    ]),
    log: addReq(2),
    tip: "Choose: sell 2 Scrap for 4 Money, or buy 3 Scrap for 2 Money. Log for 2 Req.",
  }),
];

/** Zone layout — 3 factions, 3 commons, workshop, docks. */
export const ZONES: Zone[] = [
  {
    id: "corp",
    name: "CORPORATE",
    icon: "🏛",
    type: "faction",
    fk: "corpInf",
    color: FC.corp,
    color0: FC0.corp,
    tip: "Dispatch here for +1 Corporate influence. Money and authority.",
    slots: [
      newSlot({
        name: "File Report",
        reward: addMoney(2),
        tip: "Free action. Gain 2 Money. No cost, always available.",
      }),
      newSlot({
        name: "Executive Contract",
        cost: guard(hasTech(2), payTech(2), { gateLabel: "2 T" }),
        gate: hasInf("corpInf", 5),
        gateLabel: "Corp ≥ 5",
        reward: pipe(addMoney(7), addActions(1)),
        tip: "Spend 2 Tech for massive payout: 7 Money + extra dispatch action this turn. Requires Corporate influence ≥ 5.",
      }),
    ],
  },
  {
    id: "local",
    name: "LOCALS",
    icon: "👥",
    type: "faction",
    fk: "localInf",
    color: FC.local,
    color0: FC0.local,
    tip: "Dispatch here for +1 Local influence. Community and scrap.",
    slots: [
      newSlot({
        name: "Community Aid",
        reward: pipe(addScrap(1), cycle()),
        tip: "Free. Gain 1 Scrap and cycle a card from hand (discard 1, draw 1).",
      }),
      newSlot({
        name: "Elder Council",
        cost: guard(hasParts(1), payParts(1), { gateLabel: "1 P" }),
        gate: hasInf("localInf", 5),
        gateLabel: "Local ≥ 5",
        reward: pipe(addScrap(3), addReq(2)),
        tip: "Spend 1 Part for 3 Scrap and 2 Req. Requires Local influence ≥ 5.",
      }),
    ],
  },
  {
    id: "explore",
    name: "EXPLORERS",
    icon: "🔭",
    type: "faction",
    fk: "explorerInf",
    color: FC.explore,
    color0: FC0.explore,
    tip: "Dispatch here for +1 Explorer influence. Research and card draw.",
    slots: [
      newSlot({
        name: "Field Research",
        reward: pipe(cycle(), draw(1)),
        tip: "Free. Cycle a card from hand (discard 1, draw 1) then draw 1 more.",
      }),
      newSlot({
        name: "Deep Analysis",
        cost: guard(hasTech(3), payTech(3), { gateLabel: "3 T" }),
        gate: hasInf("explorerInf", 5),
        gateLabel: "Exp ≥ 5",
        reward: pipe(burn(1), draw(2)),
        tip: "Spend 3 Tech. Burn a random card from hand (removed from the game) and draw 2. Deck thinning + refill. Requires Explorer ≥ 5.",
      }),
    ],
  },
  {
    id: "market",
    name: "OPEN MARKET",
    icon: "🏪",
    type: "common",
    color: C.pri,
    tip: "Public economy. Anyone can walk in. Time and money.",
    slots: [
      newSlot({
        name: "Browse",
        reward: pipe(addMoney(1), addParts(1)),
        tip: "Free. Gain 1 Money and 1 Part. Reliable early-game action.",
      }),
      newSlot({
        name: "Bargain Bin",
        cost: guard(hasMoney(2), payMoney(2), { gateLabel: "2 M" }),
        reward: pipe(addScrap(3), addReq(1)),
        tip: "Spend 2 Money for 3 Scrap and 1 Req. Good Scrap source.",
      }),
      newSlot({
        name: "Premium Stock",
        cost: guard(hasMoney(5), payMoney(5), { gateLabel: "5 M" }),
        reward: pipe(addTech(1), draw(2)),
        tip: "Spend 5 Money for 1 Tech and draw 2 cards. Expensive but powerful.",
      }),
    ],
  },
  {
    id: "connect",
    name: "CONNECTIONS",
    icon: "🤝",
    type: "common",
    color: C.pri,
    tip: "Hidden economy. Favors and back channels.",
    slots: [
      newSlot({
        name: "Ask Around",
        reward: pipe(addScrap(1), addReq(1)),
        tip: "Free. Gain 1 Scrap and 1 Req. Safe, flexible action.",
      }),
      newSlot({
        name: "Pull Strings",
        cost: guard(hasParts(2), payParts(2), { gateLabel: "2 P" }),
        reward: pipe(draw(1), addMoney(2)),
        tip: "Spend 2 Parts. Draw 1 card to hand and gain 2 Money.",
      }),
    ],
  },
  {
    id: "shop",
    name: "WORKSHOP",
    icon: "⚒",
    type: "special",
    color: C.dim,
    tip: "Crew only. Convert raw materials into refined ones.",
    slots: [
      newSlot({
        name: "Fabricate",
        cost: guard(hasScrap(1), payScrap(1), { gateLabel: "1 S" }),
        reward: addParts(1),
        tip: "Spend 1 Scrap to gain 1 Part. Only crew cards can be dispatched here.",
      }),
    ],
  },
  {
    id: "docks",
    name: "DOCKS",
    icon: "⚓",
    type: "docks",
    color: C.pri,
    tip: "Universal access. Every card can dispatch here. Jobs are drawn from the deck each cycle — dispatch onto one to advance it, complete it to claim its reward.",
    slots: [],
  },
];

/** Resource-letter descriptions for the `G` atom's tooltip. */
export { RC };
