/**
 * Special cards generated at runtime: sync penalty cards (Emergency Credit,
 * faction support) and event-pool cards (Interesting Visitor, Unintended
 * Consequences). These are never in the market deck — they're injected into
 * the player's discard pile by sync/event logic.
 */

import { DEFAULT_PALETTE as C, FC } from "./colors";
import { newCard } from "./card-builder";
import {
  addInf,
  addMoney,
  addParts,
  addRandomInf,
  addReq,
  burn,
  burnAfterPlay,
  draw,
  guard,
  hasMoney,
  ifElse,
  logOptional,
  optional,
  payMoney,
  pipe,
  randomDiscard,
  spendInf,
} from "./effects";
import type { Card, InfluenceKey } from "./types";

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

/** Reserve card minted from the Supply Req. button on the sync screen. */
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
