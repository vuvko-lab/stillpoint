/**
 * Zone definitions — the 7 zones on the board.
 *
 * Each zone has a `slots` array of `newSlot({...})` entries. To add a slot,
 * append a newSlot call to the relevant zone's slots array. To change a
 * slot's reward or cost, find it by name and edit inline.
 *
 * Slot effects use atoms from effects.ts: addScrap, addParts, addMoney,
 * addTech, draw, addReq, cycleMarket, burn, pipe, guard, hasX, payX, etc.
 */

import { DEFAULT_PALETTE as C, FC, FC0 } from "./colors";
import { newSlot } from "./card-builder";
import {
  addEnergy,
  addMoney,
  addParts,
  addReq,
  addScrap,
  addSyncBudget,
  addTech,
  and,
  burn,
  cycleMarket,
  discardCard,
  draw,
  guard,
  hasCardInHand,
  hasInf,
  hasMoney,
  hasParts,
  hasScrap,
  hasTech,
  payMoney,
  payParts,
  payScrap,
  payTech,
  pipe,
  spendInf,
} from "./effects";
import type { Zone } from "./types";

/** All zones on the board — 3 factions, 3 commons, workshop, docks. */
export const ZONES: Zone[] = [
  {
    id: "corp",
    name: "CORPORATE",
    icon: "🏛",
    type: "faction",
    fk: "corpInf",
    color: FC.corp,
    color0: FC0.corp,
    tip: "Dispatch here for +1 Corporate influence. Unlocks contracts and budget access.",
    slots: [
      newSlot({
        name: "File for a Budget",
        reward: addMoney(2),
      }),
      newSlot({
        name: "Research Contract",
        cost: guard(hasTech(2), payTech(2), { gateLabel: "2 T" }),
        // gate: hasInf("corpInf", 2),
        // gateLabel: `Corp ≥ 2`,
        reward: pipe(addMoney(2), addEnergy(1)),
      }),
      newSlot({
        name: "Look for Sponsorship",
        cost: guard(and(hasMoney(4), hasInf("corpInf", 1)), pipe(payMoney(4), spendInf("corpInf", 1))),
        gate: hasInf("corpInf", 5),
        gateLabel: "Corp ≥ 5",
        reward: pipe(addMoney(6), addSyncBudget(6)),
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
    tip: "Dispatch here for +1 Local influence. Community ties and resource recovery.",
    slots: [
      newSlot({
        name: "Community Aid",
        cost: guard(hasCardInHand(), discardCard(), { gateLabel: "Discard 1" }),
        reward: pipe(addScrap(1), draw(1)),
      }),
      newSlot({
        name: "Local Provider",
        cost: guard(hasParts(1), payParts(1), { gateLabel: "1 P" }),
        gate: hasInf("localInf", 3),
        gateLabel: `Local ≥ 3`,
        reward: pipe(addScrap(3), addReq(2)),
      }),
      // newSlot({
      //   name: "",
      // }),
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
    tip: "Dispatch here for +1 Explorer influence. Science teams. Field data and deck cycling.",
    slots: [
      newSlot({
        name: "Field Research",
        reward: pipe(cycleMarket(), draw(1)),
      }),
      newSlot({
        name: "Deep Analysis",
        cost: guard(hasTech(1), payTech(1), { gateLabel: "1 T" }),
        gate: hasInf("explorerInf", 2),
        gateLabel: `Exp ≥ 2`,
        reward: pipe(draw(2), burn(1)),
      }),
    ],
  },
  {
    id: "market",
    name: "OPEN MARKET",
    icon: "🏪",
    type: "common",
    color: C.pri,
    tip: "Trade hub. Money, parts, and occasional tech finds.",
    slots: [
      newSlot({
        name: "Browse",
        reward: pipe(addMoney(3)),
      }),
      newSlot({
        name: "Bargain Bin",
        cost: guard(hasMoney(2), payMoney(2), { gateLabel: "2 M" }),
        reward: pipe(addScrap(3)),
      }),
      newSlot({
        name: "Premium Stock",
        cost: guard(hasMoney(5), payMoney(5), { gateLabel: "5 M" }),
        gate: hasInf("explorerInf", 2),
        gateLabel: `Exp ≥ 2`,
        reward: pipe(addTech(1), draw(2)),
      }),
    ],
  },
  {
    id: "connect",
    name: "CONNECTIONS",
    icon: "🤝",
    type: "common",
    color: C.pri,
    tip: "Network contacts. Scrap, Req, and card draw.",
    slots: [
      newSlot({
        name: "Ask Around",
        reward: pipe(addScrap(1), addReq(1)),
      }),
      newSlot({
        name: "Pull Strings",
        cost: guard(hasParts(2), payParts(2), { gateLabel: "2 P" }),
        reward: pipe(draw(1), addMoney(4)),
      }),
      newSlot({
        name: "Collect",
        gate: hasInf("localInf", 3),
        gateLabel: `Local ≥ 3`,
        reward: pipe(addScrap(2), addParts(1)),
      }),
    ],
  },
  {
    id: "shop",
    name: "WORKSHOP",
    icon: "⚒",
    type: "special",
    color: C.dim,
    tip: "Crew only. Convert Scrap into Parts.",
    slots: [
      newSlot({
        name: "Fabricate",
        cost: guard(hasScrap(3), payScrap(3), { gateLabel: "3 S" }),
        reward: addParts(4),
      }),
      newSlot({
        name: "Design",
        cost: guard(hasParts(3), payParts(3), { gateLabel: "3 P" }),
        reward: addTech(2),
      }),
    ],
  },
  {
    id: "docks",
    name: "DOCKS",
    icon: "⚓",
    type: "docks",
    color: C.pri,
    tip: "Complete dock jobs to earn Req and resources.",
    slots: [],
  },
];
