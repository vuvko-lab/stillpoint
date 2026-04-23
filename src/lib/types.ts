/**
 * Shared TypeScript types for game data and state.
 *
 * No Zod schemas yet — the game data in [game-data.ts](./game-data.ts) is
 * trusted literal data defined in-repo, so runtime validation would add
 * cost without safety benefit. Zod will land in Phase 2+ at the real
 * trust boundary (localStorage save/load) where external-input
 * validation is warranted per [CLAUDE-frontend.md][1].
 *
 * [1]: ../../docs/CLAUDE-frontend.md
 */

import type { HexColor, ResourceKey } from "./colors";

// ── Shop ────────────────────────────────────────────────────────────────

export type ShopKind = "budget" | "card" | "upgrade" | "board";

export interface SyncShopDef {
  id: string;
  kind: ShopKind;
  title: string;
  desc: string;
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

export type ActionKey = "D" | "X" | "Y" | "Z" | "B" | "W" | "A" | "V";

/** Two-char faction-influence codes — gain (`+`) or spend (`-`). */
export type InfluenceGlyph =
  | "corp+"
  | "corp-"
  | "local+"
  | "local-"
  | "explore+"
  | "explore-";

/** Tag usable in a glyph tuple: a resource, an action, or a faction influence. */
export type GlyphTag = ResourceKey | ActionKey | InfluenceGlyph;

/**
 * A single visual fragment in a dispatch/log/reward array.
 *  - `string` — literal text ("+1", " ", "or", "→")
 *  - `[ResourceKey]` — small colored resource letter (e.g. `["S"]`)
 *  - `[ActionKey]` / `[ActionKey, number]` — action icon (±count)
 *  - `["R", number]` — Requisition diamond
 */
export type GlyphPart =
  | string
  | readonly [GlyphTag]
  | readonly [GlyphTag, number];

/** A keyword tooltip definition. */
export interface Keyword {
  title: string;
  color: HexColor;
  desc: string;
}

// ── State ──────────────────────────────────────────────────────────────

export type GamePhase = "tutorial" | "draw" | "dispatch" | "spending" | "sync";

export interface SyncEventDef {
  id: string;
  title: string;
  /** Budget cost. Positive = bad for player; negative = good (adds back to remaining budget). */
  cost: number;
  condition?: (s: GameState) => boolean;
  apply: (s: GameState) => { state: GameState; desc: string };
}

export interface AppliedSyncEvent {
  id: string;
  title: string;
  desc: string;
  cost: number;
}

export interface PlacedCard {
  card: Card;
  zoneId: string;
  slot: string;
}

export interface PendingDispatchBase {
  card: Card;
  desc: GlyphPart[];
  kind?: "dispatch" | "log";
}

export interface PendingDispatchWithOptions extends PendingDispatchBase {
  options: readonly DispatchOption[];
}

export type PendingDispatch = PendingDispatchBase | PendingDispatchWithOptions;

export interface GameState {
  cycle: number;
  phase: GamePhase;
  tutStep: number;
  mode: "story" | "survival";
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
  actions: number;
  actionsMax: number;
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

export type CardType = "CREW" | "OPP";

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
  dispatchCheck?: StatePredicate;
  dispatchOptions?: DispatchOption[];
  cycleMarket?: boolean;
  freeSlot?: boolean;
  unlockSlot?: boolean;
  discardCard?: boolean;
  cycleCard?: boolean;
  burnCard?: boolean;
  burnAfterPlay?: boolean;
  logE: GlyphPart[] | null;
  logFn: StateFn;
  accent: HexColor;
  tip: string;
}

// ── Board ──────────────────────────────────────────────────────────────

export type ZoneType = "faction" | "common" | "special" | "docks";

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
  tip: string;
  cycleMarket?: boolean;
  freeSlot?: boolean;
  unlockSlot?: boolean;
  discardCard?: boolean;
  cycleCard?: boolean;
  burnCard?: boolean;
}

/** `fk` is the GameState field holding this zone's influence (factions only). */
export type InfluenceKey = "corpInf" | "localInf" | "explorerInf";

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
