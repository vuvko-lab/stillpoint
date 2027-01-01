/**
 * Data-driven sync screen shop items.
 *
 * Four categories: budget boosts (repeatable, refundable), card additions,
 * permanent card upgrades (player picks a target card), and permanent board
 * upgrades (extra slots on zones).
 */

import {
  addParts,
  addProgress,
  addSyncBudget,
  draw,
  hasInf,
  hasMoney,
  hasTech,
  payTech,
  spendInf,
} from "./effects";
import { SUPPLY_REQ_DEF, createFactionSupportCard } from "./data-sync-cards";
import type { Card, GameState, GlyphPart, Slot, StateFn, SyncShopDef } from "./types";

// Compose two StateFns sequentially.
const compose = (f: StateFn, g: StateFn): StateFn => (s) => g(f(s));

/**
 * Staple an extra effect onto a card's dispatch side. Cards with an optional
 * dispatch resolve through a confirm modal, so their extra goes into
 * `dispatchBonusFn`, which fires even when the player declines.
 */
const addToDispatch = (card: Card, extra: StateFn): Partial<Card> =>
  card.dispatchOptional
    ? { dispatchBonusFn: card.dispatchBonusFn ? compose(card.dispatchBonusFn, extra) : extra }
    : { dispatchFn: compose(card.dispatchFn, extra) };

// ── Budget ─────────────────────────────────────────────────────────────────

const shop_budget: SyncShopDef = {
  id: "shop_budget",
  kind: "budget",
  title: "Credit Budget",
  costLabel: "M1",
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

// Faction-influence upgrades: each faction has a fixed bonus (corp = +2 sync
// budget, local = +1 draw, explorer = +1 dock progress) and the player picks
// whether to staple it onto the chosen card's DISP or LOG side.

const shop_upgrade_corp_disp: SyncShopDef = {
  id: "shop_upgrade_corp_disp",
  kind: "upgrade",
  title: "Corp Mastery — DISP",
  costLabel: "3 Corp inf",
  rewardLabel: "chosen card DISP +2 budget",
  costGlyph: [["corp-", 3]],
  rewardGlyph: ["+", ["U", 2]],
  maxPerSync: 0,
  check: hasInf("corpInf", 3),
  pay: spendInf("corpInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    ...addToDispatch(card, addSyncBudget(2).fn),
    disp: [...card.disp, " +", ["U", 2]] as GlyphPart[],
  }),
};

const shop_upgrade_corp_log: SyncShopDef = {
  id: "shop_upgrade_corp_log",
  kind: "upgrade",
  title: "Corp Mastery — LOG",
  costLabel: "3 Corp inf",
  rewardLabel: "chosen card LOG +2 budget",
  costGlyph: [["corp-", 3]],
  rewardGlyph: ["+", ["U", 2]],
  maxPerSync: 0,
  check: hasInf("corpInf", 3),
  pay: spendInf("corpInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    logFn: compose(card.logFn, addSyncBudget(2).fn),
    logE: [...(card.logE ?? []), " +", ["U", 2]] as GlyphPart[],
  }),
};

const shop_upgrade_local_disp: SyncShopDef = {
  id: "shop_upgrade_local_disp",
  kind: "upgrade",
  title: "Local Network — DISP",
  costLabel: "3 Local inf",
  rewardLabel: "chosen card DISP +draw 1",
  costGlyph: [["local-", 3]],
  rewardGlyph: ["+", ["D"]],
  maxPerSync: 0,
  check: hasInf("localInf", 3),
  pay: spendInf("localInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    ...addToDispatch(card, draw(1).fn),
    disp: [...card.disp, " +", ["D"]] as GlyphPart[],
  }),
};

const shop_upgrade_local_log: SyncShopDef = {
  id: "shop_upgrade_local_log",
  kind: "upgrade",
  title: "Local Network — LOG",
  costLabel: "3 Local inf",
  rewardLabel: "chosen card LOG +draw 1",
  costGlyph: [["local-", 3]],
  rewardGlyph: ["+", ["D"]],
  maxPerSync: 0,
  check: hasInf("localInf", 3),
  pay: spendInf("localInf", 3).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    logFn: compose(card.logFn, draw(1).fn),
    logE: [...(card.logE ?? []), " +", ["D"]] as GlyphPart[],
  }),
};

const shop_upgrade_explorer_disp: SyncShopDef = {
  id: "shop_upgrade_explorer_disp",
  kind: "upgrade",
  title: "Explorer Insight — DISP",
  costLabel: "2 Explorer inf",
  rewardLabel: "chosen card DISP +1 progress",
  costGlyph: [["explore-", 2]],
  rewardGlyph: ["+", ["V"]],
  maxPerSync: 0,
  check: hasInf("explorerInf", 2),
  pay: spendInf("explorerInf", 2).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    ...addToDispatch(card, addProgress(1).fn),
    disp: [...card.disp, " +", ["V"]] as GlyphPart[],
  }),
};

const shop_upgrade_explorer_log: SyncShopDef = {
  id: "shop_upgrade_explorer_log",
  kind: "upgrade",
  title: "Explorer Insight — LOG",
  costLabel: "2 Explorer inf",
  rewardLabel: "chosen card LOG +1 progress",
  costGlyph: [["explore-", 2]],
  rewardGlyph: ["+", ["V"]],
  maxPerSync: 0,
  check: hasInf("explorerInf", 2),
  pay: spendInf("explorerInf", 2).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    logFn: compose(card.logFn, addProgress(1).fn),
    logE: [...(card.logE ?? []), " +", ["V"]] as GlyphPart[],
  }),
};

const shop_upgrade_tech: SyncShopDef = {
  id: "shop_upgrade_tech",
  kind: "upgrade",
  title: "Tech Integration",
  costLabel: "2 Tech",
  rewardLabel: "chosen card DISP +P1",
  costGlyph: [["T", 2]],
  rewardGlyph: ["+", ["P"]],
  maxPerSync: 0,
  check: hasTech(2),
  pay: payTech(2).fn,
  targetable: () => true,
  applyToCard: (card: Card): Card => ({
    ...card,
    ...addToDispatch(card, addParts(1).fn),
    disp: [...card.disp, " +", ["P"]] as GlyphPart[],
  }),
};

// ── Board upgrades ─────────────────────────────────────────────────────────

// Zone-wide progress bonuses. These don't add new slots — they're presence
// markers checked in `placeCard` after a slot's normal reward fires, and
// grant +1 dock job progress on every dispatch into the listed zone.
// Bonuses apply to slots that don't exist yet at purchase time too (future
// dock jobs, board-upgrade slots), since the check is by `zoneId`.

const shop_board_workshop: SyncShopDef = {
  id: "shop_board_workshop",
  kind: "board",
  title: "Workshop Pipeline",
  costLabel: "4 Tech",
  rewardLabel: "+1 progress on every Workshop dispatch",
  costGlyph: [["T", 4]],
  rewardGlyph: ["+", ["V"], " Workshop"],
  maxPerSync: 1,
  check: (s) => s.tech >= 4 && !s.boardUpgradeIds.includes("shop_board_workshop"),
  pay: payTech(4).fn,
  boardZoneId: "shop",
};

const shop_board_market: SyncShopDef = {
  id: "shop_board_dock",
  kind: "board",
  title: "Dock Tooling",
  costLabel: "3 Tech",
  rewardLabel: "+1 progress on every Dock dispatch (current + future jobs)",
  costGlyph: [["T", 3]],
  rewardGlyph: ["+", ["V"], " Docks"],
  maxPerSync: 1,
  check: (s) => s.tech >= 3 && !s.boardUpgradeIds.includes("shop_board_dock"),
  pay: payTech(3).fn,
  boardZoneId: "docks",
};

/**
 * Zones that grant +1 dock job progress on every successful dispatch when
 * the corresponding board upgrade has been purchased. Read by `placeCard`
 * after the slot's normal reward fires.
 */
export const ZONE_PROGRESS_BONUS: Record<string, string> = {
  shop_board_workshop: "shop",
  shop_board_dock: "docks",
};

/**
 * Apply an upgrade to every copy of a card. The collection, crew roster and
 * piles each hold their own card objects, so patching only one of them
 * leaves the card the player actually draws unchanged.
 */
export function upgradeCardEverywhere(
  s: GameState,
  cardId: string,
  applyToCard: (card: Card) => Card,
): GameState {
  const patch = (cards: Card[]): Card[] =>
    cards.map((c) => (c.id === cardId ? applyToCard(c) : c));
  return {
    ...s,
    collection: patch(s.collection),
    crew: patch(s.crew),
    deck: patch(s.deck),
    hand: patch(s.hand),
    discard: patch(s.discard),
  };
}

// ── Exports ────────────────────────────────────────────────────────────────

export const SYNC_SHOP: SyncShopDef[] = [
  shop_budget,
  shop_corp_support,
  shop_local_support,
  shop_explorer_support,
  shop_reserve_supply,
  shop_upgrade_corp_disp,
  shop_upgrade_corp_log,
  shop_upgrade_local_disp,
  shop_upgrade_local_log,
  shop_upgrade_explorer_disp,
  shop_upgrade_explorer_log,
  shop_upgrade_tech,
  shop_board_workshop,
  shop_board_market,
];

/** Return extra board slots injected by purchased board upgrades for a given zone. */
export function getBoardUpgradeSlots(boardUpgradeIds: string[], zoneId: string): Slot[] {
  return SYNC_SHOP.filter(
    (item) =>
      item.kind === "board" &&
      item.boardZoneId === zoneId &&
      boardUpgradeIds.includes(item.id) &&
      !!item.makeBoardSlot,
  ).map((item) => item.makeBoardSlot!());
}
