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
  draw,
  guard,
  hasMoney,
  noop,
  optional,
  payMoney,
  pipe,
} from "./effects";
import type { Card } from "./types";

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
    tip: "",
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
      guard(hasMoney(2), pipe(payMoney(2), draw(2)), { gateLabel: "2 M" }),
    ),
    disp: [["M", 2], "=>", ["D", 2]],
    log: addReq(2),
    tip: "",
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

/** Starter opportunity deck dealt at game start. */
export const OPP: Card[] = [
  volunteerStarter("vol1"),
  volunteerStarter("vol2"),
  automationStarter("au1"),
  automationStarter("au2"),
  routineStarter("di1"),
  routineStarter("di2"),
];
