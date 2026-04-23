/**
 * Data-driven sync screen shop items.
 *
 * Four categories: budget boosts (repeatable, refundable), card additions,
 * permanent card upgrades (player picks a target card), and permanent board
 * upgrades (extra slots on zones).
 */

import {
  addMoney,
  addParts,
  addScrap,
  draw,
  guard,
  hasInf,
  hasMoney,
  hasTech,
  hasScrap,
  payTech,
  payScrap,
  spendInf,
} from "./effects";
import { newSlot } from "./card-builder";
import { SUPPLY_REQ_DEF, createFactionSupportCard } from "./data-sync-cards";
import type { Card, GlyphPart, Slot, StateFn, SyncShopDef } from "./types";

// Compose two StateFns sequentially.
const compose = (f: StateFn, g: StateFn): StateFn => (s) => g(f(s));

// ── Budget ─────────────────────────────────────────────────────────────────

const shop_budget: SyncShopDef = {
  id: "shop_budget",
  kind: "budget",
  title: "Credit Budget",
  desc: "Pay 1M to increase sync budget by 1 for this audit.",
  costLabel: "1M",
  rewardLabel: "+1 budget",
  costGlyph: [["M"]],
  rewardGlyph: ["+1 budget"],
  maxPerSync: 0,
  check: hasMoney(1),
  apply: (s) => ({ ...s, credits: s.credits - 1, syncBudgetBonus: s.syncBudgetBonus + 1 }),
  refund: (s) => ({ ...s, credits: s.credits + 1, syncBudgetBonus: s.syncBudgetBonus - 1 }),
};

// ── Card additions ─────────────────────────────────────────────────────────

const shop_corp_support: SyncShopDef = {
  id: "shop_corp_support",
  kind: "card",
  title: "Corp Support",
  desc: "Spend 4 Corp inf to gain a Corp Support card (draw 1 / +1 Req +1 Corp inf, burns).",
  costLabel: "4 Corp inf",
  rewardLabel: "Obtain a {card} card",
  costGlyph: [["corp-", 4]],
  rewardGlyph: [["D"], " card"],
  maxPerSync: 0,
  check: hasInf("corpInf", 4),
  rewardCard: createFactionSupportCard("corp"),
  apply: (s) => {
    const card = createFactionSupportCard("corp");
    const t = spendInf("corpInf", 4).fn(s);
    return { ...t, discard: [...t.discard, card], collection: [...t.collection, card] };
  },
};

const shop_local_support: SyncShopDef = {
  id: "shop_local_support",
  kind: "card",
  title: "Local Support",
  desc: "Spend 4 Local inf to gain a Local Support card (+1 Req +1 Local inf / draw 1, burns).",
  costLabel: "4 Local inf",
  rewardLabel: "Obtain a {card} card",
  costGlyph: [["local-", 4]],
  rewardGlyph: [["D"], " card"],
  maxPerSync: 0,
  check: hasInf("localInf", 4),
  rewardCard: createFactionSupportCard("local"),
  apply: (s) => {
    const card = createFactionSupportCard("local");
    const t = spendInf("localInf", 4).fn(s);
    return { ...t, discard: [...t.discard, card], collection: [...t.collection, card] };
  },
};

const shop_explorer_support: SyncShopDef = {
  id: "shop_explorer_support",
  kind: "card",
  title: "Explorer Support",
  desc: "Spend 4 Explorer inf to gain an Explorer Support card (+1 Req +1 Explorer inf / draw 1, burns).",
  costLabel: "4 Explorer inf",
  rewardLabel: "Obtain a {card} card",
  costGlyph: [["explore-", 4]],
  rewardGlyph: [["D"], " card"],
  maxPerSync: 0,
  check: hasInf("explorerInf", 4),
  rewardCard: createFactionSupportCard("explorer"),
  apply: (s) => {
    const card = createFactionSupportCard("explorer");
    const t = spendInf("explorerInf", 4).fn(s);
    return { ...t, discard: [...t.discard, card], collection: [...t.collection, card] };
  },
};

const shop_reserve_supply: SyncShopDef = {
  id: "shop_reserve_supply",
  kind: "card",
  title: "Reserve Supply",
  desc: "Spend 2 Req to gain a Supply Req. card (Parts / Money). Max 2 per sync.",
  costLabel: "2 Req",
  rewardLabel: "Gain {card}",
  costGlyph: [["R", 2]],
  rewardGlyph: [["D"], " card"],
  maxPerSync: 2,
  check: (s) => s.req >= 2,
  rewardCard: { ...SUPPLY_REQ_DEF, id: "res_preview" },
  apply: (s) => {
    const card = { ...SUPPLY_REQ_DEF, id: `res${Date.now()}` };
    return { ...s, req: s.req - 2, discard: [...s.discard, card], collection: [...s.collection, card] };
  },
};

// ── Card upgrades ──────────────────────────────────────────────────────────

const shop_upgrade_corp: SyncShopDef = {
  id: "shop_upgrade_corp",
  kind: "upgrade",
  title: "Corp Mastery",
  desc: "Spend 3 Corp inf. Choose a card — its LOG permanently gains +1M.",
  costLabel: "3 Corp inf",
  rewardLabel: "chosen card LOG +1M",
  costGlyph: [["corp-", 3]],
  rewardGlyph: ["+", ["M"]],
  maxPerSync: 0,
  check: hasInf("corpInf", 3),
  pay: spendInf("corpInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    logFn: compose(card.logFn, addMoney(1).fn),
    logE: [...(card.logE ?? []), " +", ["M"]] as GlyphPart[],
  }),
};

const shop_upgrade_local: SyncShopDef = {
  id: "shop_upgrade_local",
  kind: "upgrade",
  title: "Local Network",
  desc: "Spend 3 Local inf. Choose a card — its LOG permanently gains +1S.",
  costLabel: "3 Local inf",
  rewardLabel: "chosen card LOG +1S",
  costGlyph: [["local-", 3]],
  rewardGlyph: ["+", ["S"]],
  maxPerSync: 0,
  check: hasInf("localInf", 3),
  pay: spendInf("localInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    logFn: compose(card.logFn, addScrap(1).fn),
    logE: [...(card.logE ?? []), " +", ["S"]] as GlyphPart[],
  }),
};

const shop_upgrade_explorer: SyncShopDef = {
  id: "shop_upgrade_explorer",
  kind: "upgrade",
  title: "Explorer Insight",
  desc: "Spend 2 Explorer inf. Choose a card — its DISPATCH permanently gains draw 1.",
  costLabel: "2 Explorer inf",
  rewardLabel: "chosen card DISP +draw 1",
  costGlyph: [["explore-", 2]],
  rewardGlyph: ["+", ["D"]],
  maxPerSync: 0,
  check: hasInf("explorerInf", 2),
  pay: spendInf("explorerInf", 2).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    dispatchFn: compose(card.dispatchFn, draw(1).fn),
    disp: [...card.disp, " +", ["D"]] as GlyphPart[],
  }),
};

const shop_upgrade_tech: SyncShopDef = {
  id: "shop_upgrade_tech",
  kind: "upgrade",
  title: "Tech Integration",
  desc: "Spend 2 Tech. Choose a card — its DISPATCH permanently gains +1P.",
  costLabel: "2 Tech",
  rewardLabel: "chosen card DISP +1P",
  costGlyph: [["T", 2]],
  rewardGlyph: ["+", ["P"]],
  maxPerSync: 0,
  check: hasTech(2),
  pay: payTech(2).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    dispatchFn: compose(card.dispatchFn, addParts(1).fn),
    disp: [...card.disp, " +", ["P"]] as GlyphPart[],
  }),
};

// ── Board upgrades ─────────────────────────────────────────────────────────

const shop_board_workshop: SyncShopDef = {
  id: "shop_board_workshop",
  kind: "board",
  title: "Workshop Expansion",
  desc: "Spend 4 Tech. Add a second Fabricate slot to the Workshop (permanent).",
  costLabel: "4 Tech",
  rewardLabel: "2nd Fabricate slot",
  costGlyph: [["T", 4]],
  rewardGlyph: ["+ Fabricate slot"],
  maxPerSync: 1,
  check: (s) => s.tech >= 4 && !s.boardUpgradeIds.includes("shop_board_workshop"),
  pay: payTech(4).fn,
  boardZoneId: "shop",
  makeBoardSlot: (): Slot =>
    newSlot({
      name: "Fabricate",
      cost: guard(hasScrap(3), payScrap(3), { gateLabel: "3 S" }),
      reward: addParts(4),
      tip: "Spend 3 Scrap to gain 4 Parts.",
    }),
};

const shop_board_market: SyncShopDef = {
  id: "shop_board_market",
  kind: "board",
  title: "Market Booth",
  desc: "Spend 3 Tech. Add a Bulk Supply slot to the Open Market: 3S → 3M (permanent).",
  costLabel: "3 Tech",
  rewardLabel: "Bulk Supply slot",
  costGlyph: [["T", 3]],
  rewardGlyph: ["+ Bulk Supply slot"],
  maxPerSync: 1,
  check: (s) => s.tech >= 3 && !s.boardUpgradeIds.includes("shop_board_market"),
  pay: payTech(3).fn,
  boardZoneId: "market",
  makeBoardSlot: (): Slot =>
    newSlot({
      name: "Bulk Supply",
      cost: guard(hasScrap(3), payScrap(3), { gateLabel: "3 S" }),
      reward: addMoney(3),
      tip: "Spend 3 Scrap for 3 Money.",
    }),
};

// ── Exports ────────────────────────────────────────────────────────────────

export const SYNC_SHOP: SyncShopDef[] = [
  shop_budget,
  shop_corp_support,
  shop_local_support,
  shop_explorer_support,
  shop_reserve_supply,
  shop_upgrade_corp,
  shop_upgrade_local,
  shop_upgrade_explorer,
  shop_upgrade_tech,
  shop_board_workshop,
  shop_board_market,
];

/** Return extra board slots injected by purchased board upgrades for a given zone. */
export function getBoardUpgradeSlots(boardUpgradeIds: string[], zoneId: string): Slot[] {
  return SYNC_SHOP.filter(
    (item) => item.kind === "board" && item.boardZoneId === zoneId && boardUpgradeIds.includes(item.id),
  ).map((item) => item.makeBoardSlot!());
}
