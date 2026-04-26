/**
 * Permanent crew roster and starter opportunity deck.
 *
 * CREW cards return to hand at the start of every cycle.
 * OPP starters are the cards the player begins the game with.
 */

import { DEFAULT_PALETTE as C } from "./colors";
import { newCard } from "./card-builder";
import {
  addInf,
  addMoney,
  addParts,
  addReq,
  addScrap,
  burnAfterPlay,
  draw,
  guard,
  hasMoney,
  noop,
  optional,
  payMoney,
  pipe,
} from "./effects";
import type { Card } from "./types";

// ── Hireable crew prospects ────────────────────────────────────────────────
// Not part of the starter roster. Surfaced via faction "recruit" OPP cards
// (see data-market.ts) which push these onto the market row. When the player
// pays Req to buy one, it lands in discard; drawPhase then promotes any
// CREW-typed card found in discard into `t.crew` so it joins the rotation
// on the next cycle.

export const auditorMarsh: Card = newCard({
  id: "crew_auditor",
  type: "CREW",
  name: "Auditor Marsh",
  title: "Compliance Officer",
  zones: ["corp", "connect", "market", "docks"],
  rc: 5,
  accent: C.warn1,
  dispatch: addMoney(1),
  log: pipe(addInf("corpInf", 1), addReq(1)),
});

export const forewomanRieke: Card = newCard({
  id: "crew_foreman",
  type: "CREW",
  name: "Forewoman Rieke",
  title: "Habitat Foreman",
  zones: ["local", "shop", "market", "docks"],
  rc: 5,
  accent: C.ok1,
  dispatch: addScrap(1),
  log: pipe(addInf("localInf", 1), addReq(1)),
});

export const scoutTavi: Card = newCard({
  id: "crew_scout",
  type: "CREW",
  name: "Scout Tavi",
  title: "Field Scout",
  zones: ["explore", "connect", "shop", "docks"],
  rc: 5,
  accent: C.info1,
  dispatch: draw(1),
  log: pipe(addInf("explorerInf", 1), addReq(1)),
});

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
    dispatch: pipe(addParts(1), ),
    log: pipe(addScrap(1), addMoney(1), addReq(1)),
  }),
  newCard({
    id: "chen",
    type: "CREW",
    name: "Chen",
    title: "Maintenance Lead",
    zones: ["market", "connect", "corp", "explore", "shop", "docks"],
    rc: 5,
    accent: C.ok1,
    dispatch: optional(
      guard(hasMoney(2), pipe(payMoney(2), draw(1)), { gateLabel: "2 M" }),
    ),
    disp: [["M", 2], "=>", ["D", 1]],
    log: addReq(2),
  }),
];

const volunteerStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Settlement Volunteer",
    zones: ["market", "docks"],
    rc: 1,
    accent: C.warn1,
    dispatch: noop(),
    disp: ["—"],
    log: addInf("localInf", 1),
  });

const automationStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Station Automation",
    zones: ["docks"],
    rc: 1,
    accent: C.dim,
    dispatch: noop(),
    disp: ["—"],
    log: addReq(1),
  });

const routineStarter = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Seek Opportunities",
    zones: [],
    rc: 1,
    accent: C.warn1,
    dispatch: noop(),
    disp: ["—"],
    log: addReq(2),
  });

const establishLink = (id: string): Card => 
  newCard({
    id,
    type: "OPP",
    name: "Establish Link",
    zones: ["local", "corp", "explore"],
    rc: 1,
    accent: C.dim,
    dispatch: burnAfterPlay(),
    disp: ["Burn this card"],
    log: noop(),
  });

const broaderLink = (id: string): Card =>
  newCard({
    id,
    type: "OPP",
    name: "Discussion",
    zones: ["local", "corp", "explore", "connect"],
    rc: 1,
    accent: C.dim,
    dispatch: noop(),
    disp: ["—"],
    log: addReq(1),
  });

/** Starter opportunity deck dealt at game start. */
export const OPP: Card[] = [
  volunteerStarter("vol1"),
  // volunteerStarter("vol2"),
  establishLink("link1"),
  establishLink("link2"),
  automationStarter("au1"),
  // automationStarter("au2"),
  routineStarter("di1"),
  // routineStarter("di2"),
  broaderLink("disc1"),
];
