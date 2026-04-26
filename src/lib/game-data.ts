/**
 * Game data barrel — shared UI constants plus re-exports from the data modules.
 *
 * Content lives in focused files:
 *   data-crew.ts       — CREW roster and starter OPP deck
 *   data-market.ts     — MKT market deck (30 cards)
 *   data-zones.ts      — ZONES board layout and slot definitions
 *   data-sync-cards.ts — CREDIT_CARD_DEF, SUPPLY_REQ_DEF, runtime card factories
 *
 * This file keeps RDESC / RNAME_FULL / KEYWORDS (referenced by UI atoms) and
 * re-exports everything else so existing import sites need no changes.
 */

import { DEFAULT_PALETTE as C } from "./colors";
import type { ResourceKey } from "./colors";
import type { Keyword } from "./types";

export { CREW, OPP } from "./data-crew";
export { MKT } from "./data-market";
export { ZONES } from "./data-zones";
export {
  CREDIT_CARD_DEF,
  SUPPLY_REQ_DEF,
  newSupplyReq,
  createFactionSupportCard,
  createInterestingVisitorCard,
  createUnintendedConsequencesCard,
} from "./data-sync-cards";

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
