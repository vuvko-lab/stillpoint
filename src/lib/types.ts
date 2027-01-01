/**
 * Shared types for game data and state.
 *
 * Zod-first where it buys safety: every scalar union and pure-data shape
 * is declared as a Zod schema and the TS type is derived via `z.infer<>`.
 * Runtime shapes that carry functions (`Card`, `Slot`, `GameState`,
 * `Job`, `PendingDispatch`, …) remain TS interfaces — Zod cannot
 * meaningfully validate functions, and wrapping them in `z.custom()`
 * would be a rubber stamp that costs iteration speed without adding
 * safety. The real trust boundary is save/load; [./save-load.ts](./save-load.ts)
 * owns the `SavedState` Zod schema that validates persisted data on load.
 */

import { z } from "zod";
import type { HexColor } from "./colors";

// ── Shop ────────────────────────────────────────────────────────────────

export const ShopKindSchema = z.enum(["budget", "card", "upgrade", "board"]);
export type ShopKind = z.infer<typeof ShopKindSchema>;

export interface SyncShopDef {
  id: string;
  kind: ShopKind;
  title: string;
  costLabel: string;
  rewardLabel: string;
  costGlyph: GlyphPart[];
  rewardGlyph: GlyphPart[];
  /** 0 = unlimited (affordability is the only gate). */
  maxPerSync: number;
  check: StatePredicate;

  // kind: "budget" | "card"
  apply?: StateFn;
  // kind: "budget" only — refund one purchase
  refund?: StateFn;

  // kind: "upgrade" — player picks a target card
  pay?: StateFn;
  targetable?: (card: Card) => boolean;
  applyToCard?: (card: Card) => Card;

  // kind: "board" — permanent extra slot on a zone
  boardZoneId?: string;
  makeBoardSlot?: () => Slot;

  /** For card-kind items: a preview card instance to show in reward tooltips. */
  rewardCard?: Card;
}

// ── Glyphs ─────────────────────────────────────────────────────────────
// Tokens rendered inside card/slot dispatch and log descriptions.

export const ActionKeySchema = z.enum(["D", "X", "Y", "Z", "B", "W", "A", "V", "U"]);
export type ActionKey = z.infer<typeof ActionKeySchema>;

/** Two-char faction-influence codes — gain (`+`) or spend (`-`). */
export const InfluenceGlyphSchema = z.enum([
  "corp+",
  "corp-",
  "local+",
  "local-",
  "explore+",
  "explore-",
]);
export type InfluenceGlyph = z.infer<typeof InfluenceGlyphSchema>;

/**
 * Resource keys mirrored from [./colors.ts](./colors.ts) so `GlyphTag` can
 * be built from a single Zod union. Keep in sync with `ResourceKey` there.
 */
export const ResourceKeyGlyphSchema = z.enum(["S", "P", "T", "M", "R"]);

/** Tag usable in a glyph tuple: a resource, an action, or a faction influence. */
export const GlyphTagSchema = z.union([
  ResourceKeyGlyphSchema,
  ActionKeySchema,
  InfluenceGlyphSchema,
]);
export type GlyphTag = z.infer<typeof GlyphTagSchema>;

/**
 * A single visual fragment in a dispatch/log/reward array.
 *  - `string` — literal text ("+1", " ", "or", "=>")
 *  - `[ResourceKey]` — small colored resource letter (e.g. `["S"]`)
 *  - `[ActionKey]` / `[ActionKey, number]` — action icon (±count)
 *  - `["R", number]` — Requisition diamond
 *
 * Schema runs as mutable tuples; the runtime type is declared `readonly`
 * so literal-array constants in [./game-data.ts](./game-data.ts) stay assignable.
 */
export const GlyphPartSchema = z.union([
  z.string(),
  z.tuple([GlyphTagSchema]),
  z.tuple([GlyphTagSchema, z.number()]),
]);
export type GlyphPart =
  | string
  | readonly [GlyphTag]
  | readonly [GlyphTag, number];

/** A keyword tooltip definition. */
export const KeywordSchema = z.object({
  title: z.string(),
  color: z.string(),
  desc: z.string(),
});
export type Keyword = z.infer<typeof KeywordSchema>;

// ── State ──────────────────────────────────────────────────────────────

export const GamePhaseSchema = z.enum([
  "tutorial",
  "draw",
  "dispatch",
  "spending",
  "sync",
]);
export type GamePhase = z.infer<typeof GamePhaseSchema>;

export const GameModeSchema = z.enum(["story", "survival"]);
export type GameMode = z.infer<typeof GameModeSchema>;

export interface SyncEventDef {
  id: string;
  title: string;
  /** Budget cost. Positive = bad for player; negative = good (adds back to remaining budget). */
  cost: number;
  condition?: (s: GameState) => boolean;
  apply: (s: GameState) => { state: GameState; desc: string };
}

export const AppliedSyncEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  desc: z.string(),
  cost: z.number(),
});
export type AppliedSyncEvent = z.infer<typeof AppliedSyncEventSchema>;

export interface PlacedCard {
  card: Card;
  zoneId: string;
  slot: string;
}

export interface PendingDispatchBase {
  card: Card;
  desc: GlyphPart[];
  kind?: "dispatch" | "log";
  /** Options are the market row, in order; shown as full cards to pick from. */
  marketCycle?: boolean;
}

export interface PendingDispatchWithOptions extends PendingDispatchBase {
  options: readonly DispatchOption[];
}

export type PendingDispatch = PendingDispatchBase | PendingDispatchWithOptions;

export interface GameState {
  cycle: number;
  phase: GamePhase;
  tutStep: number;
  mode: GameMode;
  /**
   * Canonical list of every card the player owns — the union of crew +
   * all starters + every market card purchased. Only mutated on buy /
   * burn, not on pile transitions, so `calcOH` can read a single list
   * instead of walking every pile and deduping.
   */
  collection: Card[];
  crew: Card[];
  deck: Card[];
  discard: Card[];
  hand: Card[];
  placed: PlacedCard[];
  logged: Card[];
  handSize: number;
  energy: number;
  energyMax: number;
  used: number;
  scrap: number;
  parts: number;
  tech: number;
  credits: number;
  req: number;
  corpInf: number;
  localInf: number;
  explorerInf: number;
  jobsDeck: Job[];
  jobsDiscard: Job[];
  activeJobs: ActiveJob[];
  activeJobsMax: number;
  jobsCompletedThisBlock: number;
  syncJobTarget: number;
  strikes: number;
  market: Card[];
  marketDeck: Card[];
  reserveBought: number;
  reserveMax: number;
  /** Keyed by "<zoneId>:<slotIdx>" → card name (string) when used. */
  usedSlots: Record<string, string>;
  /** Keyed by "<zoneId>:<slotIdx>" → reason label (string) when locked by events. */
  lockedSlots: Record<string, string>;
  /** Incremented only by draw() effect; reset at start of dispatch phase. */
  drawnThisCycle: number;
  pendingDispatch: PendingDispatch[];
  /**
   * Tutorial: card ids to deal first from the deck. `drawN` splices these
   * out before pulling from the shuffle. Consumed entries pop off as they
   * are drawn. Empty for survival mode.
   *
   * Tutorial step ladder (story mode):
   *   0  intro_email · 1 hand_drawn · 2 crew_intro · 3 dispatch_volunteer
   *   4  energy_intro · 5 resources_intro · 6 voss_intro · 7 dispatch_voss
   *   8  chen_intro · 9 dispatch_chen · 10 chen_optional · 11 energy_zero
   *   12 log_intro · 13 logged_zone · 14 spend_intro · 15 end_turn
   *   16 sync_email · 17 sync_review/effects/supply/targets walkthrough
   *   18 sync_done_voss · 19 dock_intro · 99 complete
   */
  tutorialDeckTop: string[];
  /** Events applied at the most recent sync — shown read-only on SyncScreen. */
  appliedSyncEvents: AppliedSyncEvent[];
  syncNumber: number;
  /** Base event budget; starts at 1, increases by 2 each sync. */
  syncBudgetBase: number;
  /** Max events per sync; starts at 1, increases by 1 each sync. */
  syncMaxEvents: number;
  /** Credits → budget conversion bonus; reset to 0 after sync resolves. */
  syncBudgetBonus: number;
  /** Per-sync purchase counts keyed by shop item id; reset after sync resolves. */
  syncShopPurchases: Record<string, number>;
  /** Permanent card patches this session: cardId → [upgradeId, ...]. */
  cardUpgrades: Record<string, string[]>;
  /** Permanent board slot additions this session: shop item ids. */
  boardUpgradeIds: string[];
  /** Zone-level extra resource costs applied by events; keyed by zoneId. Cleared each sync. */
  zoneExtraCosts: Record<string, { creditCost?: number; scrapCost?: number; label: string }>;
  /** Slot keys whose resource cost is bypassed for this sync period. */
  freedSlotCosts: Record<string, true>;
  /** Debug info from the last event selection roll. Cleared on sync resolution. */
  syncDebug: { roll: number; budget: number; totalCost: number; maxEvents: number } | null;
  /** Survival mode: base budget for job selection. Starts at 2, +2 per sync. */
  survivalJobBudgetBase: number;
  /** REQ/sync allowance before overbudget penalty kicks in. Starts at DECK_OVERHEAD_BUDGET. */
  deckBudget: number;
  /** Set true when player acknowledges the cycle-30 promotion panel — lifts the cycle cap. */
  cycleCapLifted: boolean;
  /**
   * IDs from `SYNC_REWARDS` offered to the player at the current sync.
   * Generated when the player enters the sync phase; cleared after a
   * pick is applied. Empty between syncs.
   */
  pendingSyncRewardOffers: string[];
  /**
   * Card-effect-driven bonus added to the next sync's offer count.
   * Consumed (reset to 0) when the offers are generated.
   */
  pendingSyncRewardBonus: number;
  /** Reward ids picked this sync. Continue gates on length === pick count. */
  syncRewardsPicked: string[];
  /**
   * Lasting sync-reward flag ids — checked by `placeCard` via
   * `runLastingRewardHooks`. Cleared when the next sync opens (`endCycle`)
   * so lasting bonuses span exactly one block.
   */
  activeSyncRewards: string[];
  /**
   * Snapshot of `activeJobs` at sync entry — the just-ended block's
   * unfinished jobs. Used by the Review tab so it can show ✗ rows
   * without pulling in jobs that were drawn for the next block.
   * Cleared on resolveSyncAndAdvance.
   */
  lastBlockUnfinishedJobs: ActiveJob[];
  sel: Card | null;
  log: string[];
}

// ── State transition helpers ──────────────────────────────────────────

export type StateFn = (s: GameState) => GameState;
export type StatePredicate = (s: GameState) => boolean;

// ── Jobs ───────────────────────────────────────────────────────────────

/** One dock slot definition within a multi-slot survival job. */
export interface JobSlotDef {
  costCheck?: StatePredicate;
  costPay?: StateFn;
  costGlyph?: GlyphPart[];
  costLabel?: string;
  progressPerDispatch: number;
  /** Resource bonus fired per dispatch, before progress advance (e.g. scrap jobs). */
  extraFn?: StateFn;
  extraGlyph?: GlyphPart[];
}

export interface Job {
  id: string;
  name: string;
  target: number;
  progressPerDispatch: number;
  /** Per-dispatch cost gate, if any (single-slot / story mode). */
  costCheck?: StatePredicate;
  costPay?: StateFn;
  costGlyph?: GlyphPart[];
  costLabel?: string;
  /** Fires on completion. */
  rewardFn: StateFn;
  rewardGlyph: GlyphPart[];
  tip: string;
  /** Survival mode: budget cost for greedy job selection. */
  budgetCost?: number;
  /** Survival mode: multi-slot definitions; overrides single-slot fields when present. */
  jobSlots?: JobSlotDef[];
}

export interface ActiveJob extends Job {
  progress: number;
}

// ── Cards ──────────────────────────────────────────────────────────────

export const CardTypeSchema = z.enum(["CREW", "OPP"]);
export type CardType = z.infer<typeof CardTypeSchema>;

/** One of the two branches of a multi-choice dispatch (e.g. Trade Negotiation). */
export interface DispatchOption {
  label: GlyphPart[];
  check: StatePredicate;
  fn: StateFn;
  /** When this option represents a specific card, attach it for rich display. */
  card?: Card;
}

export interface Card {
  id: string;
  type: CardType;
  name: string;
  /** Present on CREW cards (role/subtitle). */
  title?: string;
  /** Zone ids this card may be dispatched to; docks accepts anything. */
  zones: string[];
  /**
   * Requisition cost. Paid in Req to acquire a market card, and paid
   * in Money at each sync as the card's overhead contribution.
   */
  rc: number;
  disp: GlyphPart[];
  dispatchFn: StateFn;
  dispatchOptional?: boolean;
  /**
   * Extra effect stapled on by a DISP upgrade when the card's own dispatch
   * effect is optional. Fires on every dispatch, whatever the player picks.
   */
  dispatchBonusFn?: StateFn;
  dispatchCheck?: StatePredicate;
  dispatchOptions?: DispatchOption[];
  dispatchToAnyZone?: boolean;
  cycleMarket?: boolean;
  freeSlot?: boolean;
  unlockSlot?: boolean;
  discardCard?: boolean;
  cycleCard?: boolean;
  burnCard?: boolean;
  /** Burn the card from the collection after a successful dispatch. */
  burnOnDispatch?: boolean;
  /** Burn the card from the collection after its log effect resolves. */
  burnOnLog?: boolean;
  logE: GlyphPart[] | null;
  logFn: StateFn;
  accent: HexColor;
}

// ── Board ──────────────────────────────────────────────────────────────

export const ZoneTypeSchema = z.enum(["faction", "common", "special", "docks"]);
export type ZoneType = z.infer<typeof ZoneTypeSchema>;

export interface Slot {
  name: string;
  /** Vestigial — the source of truth is `pay()`. Kept only because data has it. */
  cost: unknown;
  costTxt: string | GlyphPart[];
  reward: GlyphPart[];
  /** Influence requirement label (e.g. "Corp ≥ 5"); undefined if ungated. */
  gate?: string;
  check: StatePredicate;
  pay: StateFn;
  fx: StateFn;
  cycleMarket?: boolean;
  freeSlot?: boolean;
  unlockSlot?: boolean;
  discardCard?: boolean;
  cycleCard?: boolean;
  burnCard?: boolean;
}

/** `fk` is the GameState field holding this zone's influence (factions only). */
export const InfluenceKeySchema = z.enum(["corpInf", "localInf", "explorerInf"]);
export type InfluenceKey = z.infer<typeof InfluenceKeySchema>;

export interface Zone {
  id: string;
  name: string;
  icon: string;
  type: ZoneType;
  fk?: InfluenceKey;
  color: HexColor;
  color0?: HexColor;
  tip: string;
  slots: Slot[];
}

// ── Narrative ──────────────────────────────────────────────────────────

export interface NarrativeChoice {
  text: string;
  /** Absent for pure-flavor choices that just dismiss the panel. */
  effect?: StateFn;
}

export interface Narrative {
  id: string;
  trigger: StatePredicate;
  speaker?: string;
  speakerColor?: HexColor;
  title: string;
  paras: string[];
  choices: NarrativeChoice[];
}
