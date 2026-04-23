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

import { DEFAULT_PALETTE as C, FC, FC0 } from "./colors";
import type { ResourceKey } from "./colors";
import { GATED_SLOT_REQUIREMENTS } from "./game-config";
import { newCard, newSlot } from "./card-builder";
import {
  addActions,
  addInf,
  addMoney,
  addParts,
  addRandomInf,
  addReq,
  addScrap,
  addTech,
  burn,
  burnAfterPlay,
  cycle,
  cycleMarket,
  draw,
  guard,
  hasInf,
  hasMoney,
  hasParts,
  hasScrap,
  hasTech,
  ifElse,
  logOptional,
  noop,
  optional,
  payMoney,
  payParts,
  payScrap,
  payTech,
  pickOne,
  pipe,
  randomDiscard,
  spendInf,
} from "./effects";
import type { Card, InfluenceKey, Keyword, Zone } from "./types";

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
    rc: 5,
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
    rc: 5,
    accent: C.ok1,
    dispatch: optional(
      guard(hasMoney(2), pipe(payMoney(2), draw(1)), { gateLabel: "2 M" }),
    ),
    disp: [["M", 2], "=>", ["D"]],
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
    rc: 1,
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
    rc: 1,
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
    rc: 1,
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

// ── Market card factories (×2 copies each) ────────────────────────────────

const mkPostedBounty = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Posted Bounty",
    zones: ["market", "docks"], rc: 2, accent: C.warn1,
    dispatch: addScrap(1), log: addReq(1),
    tip: "Dispatch for Scrap. Log for 1 Req. Overhead: 2M/sync.",
  });

const mkShiftSwap = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Shift Swap",
    zones: ["connect", "corp", "docks"], rc: 2, accent: C.warn1,
    dispatch: addMoney(1), log: addReq(2),
    tip: "Dispatch for Money. Log for 2 Req. Access Corp and Connect zones.",
  });

const mkLocalSupplier = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Local Supplier",
    zones: ["local", "market", "docks"], rc: 2, accent: C.ok1,
    dispatch: addParts(1), log: addInf("localInf", 1),
    tip: "Dispatch for Parts. Log for +1 Local influence. No Req.",
  });

const mkTriageProtocol = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Triage Protocol",
    zones: ["market", "connect", "docks"], rc: 2, accent: C.info1,
    dispatch: cycle(), log: addReq(1),
    tip: "Dispatch to cycle a card (discard 1 from hand, draw 1). Log for 1 Req.",
  });

const mkPing = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "PING",
    zones: ["connect", "market", "docks"], rc: 2, accent: C.pri,
    dispatch: pickOne([
      { label: [["corp+"]], check: () => true, effect: addInf("corpInf", 1) },
      { label: [["local+"]], check: () => true, effect: addInf("localInf", 1) },
      { label: [["explore+"]], check: () => true, effect: addInf("explorerInf", 1) },
    ]),
    log: addReq(1),
    tip: "Dispatch to gain +1 influence in any faction. Log for 1 Req.",
  });

const mkTradeNegotiation = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Trade Negotiation",
    zones: ["market", "corp", "docks"], rc: 3, accent: C.warn1,
    dispatch: pickOne([
      { label: [["S", 2], "→", ["M", 4]], check: hasScrap(2), effect: pipe(payScrap(2), addMoney(4)) },
      { label: [["M", 2], "→", ["S", 3]], check: hasMoney(2), effect: pipe(payMoney(2), addScrap(3)) },
    ]),
    log: addReq(2),
    tip: "Choose: sell 2 Scrap for 4 Money, or buy 3 Scrap for 2 Money. Log for 2 Req.",
  });

const mkInventoryAudit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Inventory Audit",
    zones: ["market", "connect", "corp", "local"], rc: 3, accent: C.dim,
    dispatch: draw(1), log: addReq(1),
    tip: "Dispatch to draw 1 card. Log for 1 Req. Wide zone access.",
  });

const mkSectorSurvey = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Sector Survey",
    zones: ["explore", "connect", "docks"], rc: 3, accent: FC.explore,
    dispatch: pickOne([
      { label: [["P"]], check: () => true, effect: addParts(1) },
      { label: ["-1", ["P"], "→", ["D"]], check: hasParts(1), effect: pipe(payParts(1), draw(1)) },
    ]),
    log: addInf("explorerInf", 1),
    tip: "Dispatch: gain 1 Part, or pay 1 Part to draw 1 card. Log for Explorer influence.",
  });

const mkEldersTrust = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Elder's Trust",
    zones: ["local", "market"], rc: 3, accent: FC.local,
    dispatch: pipe(addScrap(2), addInf("localInf", 1)),
    log: addReq(1),
    tip: "Dispatch for +2 Scrap and +1 Local influence. Log for 1 Req.",
  });

const mkScrapDealer = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Scrap Dealer",
    zones: ["market", "docks", "local"], rc: 3, accent: C.warn1,
    dispatch: pipe(burn(1), addMoney(3)),
    log: addScrap(1),
    tip: "Dispatch: burn 1 card from your collection (your choice), gain 3 Money. Log for 1 Scrap.",
  });

/** Full 30-card market deck. Shuffled at game start; 4 dealt to the market row. */
export const MKT: Card[] = [
  // ── Tier 1 RC 2 (×2 each = 10 cards) ─────────────────────────────────
  mkPostedBounty("m_bounty1"),    mkPostedBounty("m_bounty2"),
  mkShiftSwap("m_shift1"),        mkShiftSwap("m_shift2"),
  mkLocalSupplier("m_supply1"),   mkLocalSupplier("m_supply2"),
  mkTriageProtocol("m_triage1"),  mkTriageProtocol("m_triage2"),
  mkPing("m_ping1"),              mkPing("m_ping2"),

  // ── Tier 1 RC 3 (×2 each = 10 cards) ─────────────────────────────────
  mkTradeNegotiation("m_trade1"), mkTradeNegotiation("m_trade2"),
  mkInventoryAudit("m_inv1"),     mkInventoryAudit("m_inv2"),
  mkSectorSurvey("m_survey1"),    mkSectorSurvey("m_survey2"),
  mkEldersTrust("m_elders1"),     mkEldersTrust("m_elders2"),
  mkScrapDealer("m_scrap1"),      mkScrapDealer("m_scrap2"),

  // ── Tier 2 RC 4 (×1 each = 3 cards) ──────────────────────────────────
  newCard({
    id: "m_amplifier", type: "OPP", name: "Signal Amplifier",
    zones: ["connect", "explore"], rc: 4, accent: C.info1,
    dispatch: draw(2), log: addReq(2),
    tip: "Dispatch to draw 2 cards. Log for 2 Req. Strong draw engine.",
  }),
  newCard({
    id: "m_fork", type: "OPP", name: "FORK",
    zones: ["connect", "docks"], rc: 4, accent: C.pri,
    dispatch: pipe(draw(1), addActions(1)), log: addReq(1),
    tip: "Dispatch to draw 1 card and gain +1 action this turn. Log for 1 Req.",
  }),
  newCard({
    id: "m_liaison", type: "OPP", name: "Corporate Liaison",
    zones: ["corp", "connect"], rc: 4, accent: FC.corp,
    dispatch: pipe(addMoney(2), addInf("corpInf", 1)), log: addReq(1),
    tip: "Dispatch for +2 Money and +1 Corp influence. Log for 1 Req.",
  }),

  // ── Tier 2 RC 5 (×1 each = 6 cards) ──────────────────────────────────
  newCard({
    id: "m_emreq", type: "OPP", name: "Emergency Req.",
    zones: ["connect", "market", "docks"], rc: 5, accent: C.warn1,
    dispatch: addParts(2), log: addReq(3),
    tip: "Dispatch for +2 Parts. Log for 3 Req — highest Req yield in the deck.",
  }),
  newCard({
    id: "m_transit", type: "OPP", name: "Transit Contact",
    zones: ["corp", "local", "explore"], rc: 5, accent: C.pri,
    dispatch: pickOne([
      { label: [["corp+"]], check: () => true, effect: addInf("corpInf", 1) },
      { label: [["local+"]], check: () => true, effect: addInf("localInf", 1) },
      { label: [["explore+"]], check: () => true, effect: addInf("explorerInf", 1) },
    ]),
    log: addReq(2),
    tip: "Dispatch to gain +1 influence in any faction. Log for 2 Req. Access all faction zones.",
  }),
  newCard({
    id: "m_decrypt", type: "OPP", name: "DECRYPT",
    zones: ["explore", "connect"], rc: 5, accent: FC.explore,
    dispatch: pipe(draw(1), burn(1)),
    log: pipe(addReq(2), addInf("explorerInf", 1)),
    tip: "Dispatch to draw 1 then burn 1 from collection (deck thinning). Log for 2 Req + Explorer influence.",
  }),
  newCard({
    id: "m_salvage", type: "OPP", name: "Anomalous Salvage",
    zones: ["explore"], rc: 5, accent: FC.explore,
    dispatch: addTech(1),
    log: pipe(addReq(2), addInf("explorerInf", 1)),
    tip: "Explorer zone only. Dispatch for +1 Tech. Log for 2 Req + Explorer influence.",
  }),
  newCard({
    id: "m_sudo", type: "OPP", name: "SUDO",
    zones: ["corp", "connect"], rc: 5, accent: C.err1,
    dispatch: addMoney(3),
    log: pipe(addReq(2), spendInf("corpInf", 1)),
    tip: "Dispatch for +3 Money (borrowed corporate authority). Log for 2 Req but costs 1 Corp influence.",
  }),
  newCard({
    id: "m_mirror", type: "OPP", name: "MIRROR",
    zones: ["connect", "shop", "docks"], rc: 5, accent: C.pri,
    dispatch: pipe(draw(2), burnAfterPlay()),
    log: addReq(2),
    tip: "One-shot. Dispatch to draw 2 cards (then burns). Log for 2 Req.",
  }),

  // ── Tier 2 RC 6 (×1) ──────────────────────────────────────────────────
  newCard({
    id: "m_favor", type: "OPP", name: "Overseer's Favor",
    zones: ["corp"], rc: 6, accent: FC.corp,
    dispatch: addMoney(4),
    log: addReq(3),
    tip: "Corp zone only. Dispatch for +4 Money. Log for 3 Req. Best with Corp influence.",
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
        gate: hasInf("corpInf", GATED_SLOT_REQUIREMENTS.corpInf),
        gateLabel: `Corp ≥ ${GATED_SLOT_REQUIREMENTS.corpInf}`,
        reward: pipe(addMoney(7), addActions(1)),
        tip: `Spend 2 Tech for massive payout: 7 Money + extra dispatch action this turn. Requires Corporate influence ≥ ${GATED_SLOT_REQUIREMENTS.corpInf}.`,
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
        reward: pipe(addScrap(1), cycleMarket()),
        tip: "Free. Gain 1 Scrap and cycle a market card (choose 1 to refresh).",
      }),
      newSlot({
        name: "Elder Council",
        cost: guard(hasParts(1), payParts(1), { gateLabel: "1 P" }),
        gate: hasInf("localInf", GATED_SLOT_REQUIREMENTS.localInf),
        gateLabel: `Local ≥ ${GATED_SLOT_REQUIREMENTS.localInf}`,
        reward: pipe(addScrap(3), addReq(2)),
        tip: `Spend 1 Part for 3 Scrap and 2 Req. Requires Local influence ≥ ${GATED_SLOT_REQUIREMENTS.localInf}.`,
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
        reward: pipe(cycleMarket(), draw(1)),
        tip: "Free. Cycle a market card (choose 1 to refresh) then draw 1 card.",
      }),
      newSlot({
        name: "Deep Analysis",
        cost: guard(hasTech(3), payTech(3), { gateLabel: "3 T" }),
        gate: hasInf("explorerInf", GATED_SLOT_REQUIREMENTS.explorerInf),
        gateLabel: `Exp ≥ ${GATED_SLOT_REQUIREMENTS.explorerInf}`,
        reward: pipe(draw(2), burn(1)),
        tip: `Spend 3 Tech. Draw 2 cards, then choose one card from your collection to permanently remove. Deck thinning + refill. Requires Explorer ≥ ${GATED_SLOT_REQUIREMENTS.explorerInf}.`,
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

// ── Sync overbudget card definitions ──────────────────────────────────────────

/** Emergency Credit card template. Negative rc reduces overhead permanently. */
export const CREDIT_CARD_DEF = newCard({
  id: "emergency_credit",
  type: "OPP",
  name: "Emergency Credit",
  zones: ["corp", "connect"],
  rc: -3,
  accent: C.warn1,
  dispatch: pipe(randomDiscard(), burnAfterPlay()),
  log: logOptional(ifElse(hasMoney(1), payMoney(1), spendInf("corpInf", 1))),
  tip: "Emergency Credit. DISP: discard random card (then burns). LOG: pay 1M or -1 Corp inf.",
});

const FACTION_ZONE_ID: Record<"corp" | "local" | "explorer", string> = {
  corp: "corp",
  local: "local",
  explorer: "explore",
};
const FACTION_INF_KEY: Record<"corp" | "local" | "explorer", InfluenceKey> = {
  corp: "corpInf",
  local: "localInf",
  explorer: "explorerInf",
};
const FACTION_COLOR: Record<"corp" | "local" | "explorer", string> = {
  corp: FC.corp,
  local: FC.local,
  explorer: FC.explore,
};
const FACTION_LABEL: Record<"corp" | "local" | "explorer", string> = {
  corp: "Corporate",
  local: "Local",
  explorer: "Explorer",
};

export function createFactionSupportCard(faction: "corp" | "local" | "explorer"): Card {
  const fk = FACTION_INF_KEY[faction];
  const zoneId = FACTION_ZONE_ID[faction];
  const label = FACTION_LABEL[faction];
  return newCard({
    id: `faction_support_${faction}_${Date.now()}`,
    type: "OPP",
    name: `${label} Support`,
    zones: [zoneId, "connect", "docks"],
    rc: -3,
    accent: FACTION_COLOR[faction],
    dispatch: pipe(draw(1), burnAfterPlay()),
    log: pipe(addReq(1), addInf(fk, 1), burnAfterPlay()),
    tip: `${label} Support. DISP: draw 1 (burns). LOG: +1 Req, +1 ${label} inf (burns).`,
  });
}

export function createInterestingVisitorCard(): Card {
  return newCard({
    id: `interesting_visitor_${Date.now()}`,
    type: "OPP",
    name: "Interesting Visitor",
    zones: ["connect", "market", "docks"],
    rc: 0,
    accent: C.info1,
    dispatch: pipe(burn(1), burnAfterPlay()),
    log: pipe(addRandomInf(1), addReq(1), burnAfterPlay()),
    tip: "Interesting Visitor. DISP: burn 1 (burns). LOG: +1 any faction inf, +1 Req (burns).",
  });
}

export function createUnintendedConsequencesCard(faction: "corp" | "local" | "explorer"): Card {
  const fk = FACTION_INF_KEY[faction];
  const zoneId = FACTION_ZONE_ID[faction];
  const label = FACTION_LABEL[faction];
  return newCard({
    id: `unintended_consequences_${faction}_${Date.now()}`,
    type: "OPP",
    name: "Unintended Consequences",
    zones: [zoneId, "connect", "docks"],
    rc: 1,
    accent: C.err1,
    dispatch: optional(guard(hasMoney(1), payMoney(1), { gateLabel: "1 M" })),
    log: pipe(spendInf(fk, 1), burnAfterPlay()),
    tip: `Unintended Consequences. DISP: optionally pay 1M. LOG: -1 ${label} inf (burns).`,
  });
}

export const SUPPLY_REQ_DEF = newCard({
  id: "supply_req",
  type: "OPP",
  name: "Supply Req.",
  zones: ["market", "connect", "docks"],
  rc: 2,
  accent: C.dim,
  dispatch: addParts(1),
  log: addMoney(1),
  tip: "Reserve card. Dispatch for Parts, Log for Money.",
});

