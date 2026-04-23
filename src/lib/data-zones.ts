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
import { GATED_SLOT_REQUIREMENTS } from "./game-config";
import { newSlot } from "./card-builder";
import {
  addActions,
  addMoney,
  addParts,
  addReq,
  addScrap,
  addTech,
  burn,
  cycleMarket,
  draw,
  guard,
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
