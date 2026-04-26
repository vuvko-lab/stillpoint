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
  addProgress,
  addRandomInf,
  addReq,
  burn,
  burnAfterPlay,
  burnSelf,
  draw,
  guard,
  hasMoney,
  ifElse,
  logOptional,
  logPickOne,
  noop,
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
});

/**
 * Supply Requisition factory — builds a fresh card per minted instance
 * so the burnSelf closure binds to the runtime card id rather than the
 * shared template id. Used by `buyCard("reserve")` and the save-load
 * registry.
 */
export const newSupplyReq = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Supply Req.",
    zones: ["connect", "market", "corp"],
    rc: 2,
    accent: C.dim,
    dispatch: noop(),
    disp: ["—"],
    log: logPickOne([
      { label: [["R", 2]], check: () => true, effect: addReq(2) },
      {
        label: [["B"], "=>", ["V", 1]],
        check: (s) => s.activeJobs.length > 0,
        effect: pipe(addProgress(1), burnSelf(id)),
      },
    ]),
  });

/** Reserve card template: a default-id instance for the load registry. */
export const SUPPLY_REQ_DEF: Card = newSupplyReq("supply_req");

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
  });
}

export function createUnintendedConsequencesCard(faction: "corp" | "local" | "explorer"): Card {
  const fk = FACTION_INF_KEY[faction];
  const zoneId = FACTION_ZONE_ID[faction];
  return newCard({
    id: `unintended_consequences_${faction}_${Date.now()}`,
    type: "OPP",
    name: "Unintended Consequences",
    zones: [zoneId, "connect", "docks"],
    rc: 1,
    accent: C.err1,
    dispatch: optional(guard(hasMoney(1), payMoney(1), { gateLabel: "1 M" })),
    log: pipe(spendInf(fk, 1), burnAfterPlay()),
  });
}
