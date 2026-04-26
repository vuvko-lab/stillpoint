/**
 * Composable effect atoms for card / slot / job authoring.
 *
 * An `Effect` carries three things together: the `StateFn` that mutates
 * `GameState`, the `GlyphPart[]` fragment shown in the dispatch / log /
 * reward badge, and a short tip string that feeds the auto-generated
 * tooltip. The combinators (`pipe`, `guard`, `optional`, `pickOne`) fold
 * these atoms into the same shape so the card / slot builders can wire
 * them straight into the existing `Card` / `Slot` runtime.
 *
 * See [./card-builder.ts](./card-builder.ts) for the builder side, and
 * [./game-data.ts](./game-data.ts) for every content definition that
 * consumes this module.
 */

import { advanceActiveJob, drawN, burnFromCollection } from "./deck";
import { INFLUENCE_CAP } from "./game-config";
import type {
  Card,
  GameState,
  GlyphPart,
  GlyphTag,
  InfluenceKey,
  StateFn,
  StatePredicate,
} from "./types";

export interface Effect {
  fn: StateFn;
  glyph: GlyphPart[];
  tip: string;
}

export interface GuardedEffect extends Effect {
  check: StatePredicate;
  gateLabel?: string;
}

export interface PickOneOption {
  label: GlyphPart[];
  check: StatePredicate;
  effect: Effect;
}

export type DispatchSpec =
  | Effect
  | { kind: "optional"; inner: GuardedEffect }
  | { kind: "pickOne"; options: PickOneOption[]; header?: GlyphPart[] };

export interface LogOptionalEffect extends Effect {
  optional: true;
}

/** Wraps a log effect so it shows a confirm panel during the log phase instead of firing inline. */
export const logOptional = (inner: Effect): LogOptionalEffect => ({
  ...inner,
  optional: true,
});

export type LogSpec =
  | Effect
  | LogOptionalEffect
  | { kind: "logPickOne"; options: PickOneOption[]; header?: GlyphPart[] };

/**
 * Log-time pickOne: defer the log to a confirm panel that lets the
 * player choose between mutually-exclusive effects. Mirrors the
 * dispatch-side `pickOne` so the SyncScreen / dispatch confirm UI can
 * reuse the same options list.
 */
export function logPickOne(
  options: PickOneOption[],
  opts: { header?: GlyphPart[] } = {},
): { kind: "logPickOne"; options: PickOneOption[]; header?: GlyphPart[] } {
  return { kind: "logPickOne", options, header: opts.header };
}

const signed = (n: number): string => (n >= 0 ? `+${n}` : `${n}`);

/** Icon-first glyph tuple: just the icon when n===1, icon+number when n>1. */
const qty = (code: GlyphTag, n: number): GlyphPart[] =>
  n === 1 ? [[code]] : [[code, n]];

// ── Resource add atoms ─────────────────────────────────────────────────

export const addScrap = (n: number): Effect => ({
  fn: (s) => ({ ...s, scrap: s.scrap + n }),
  glyph: qty("S", n),
  tip: `${signed(n)} Scrap`,
});

export const addParts = (n: number): Effect => ({
  fn: (s) => ({ ...s, parts: s.parts + n }),
  glyph: qty("P", n),
  tip: `${signed(n)} Parts`,
});

export const addTech = (n: number): Effect => ({
  fn: (s) => ({ ...s, tech: s.tech + n }),
  glyph: qty("T", n),
  tip: `${signed(n)} Tech`,
});

export const addMoney = (n: number): Effect => ({
  fn: (s) => ({ ...s, credits: s.credits + n }),
  glyph: qty("M", n),
  tip: `${signed(n)} Money`,
});

export const addReq = (n: number): Effect => ({
  fn: (s) => ({ ...s, req: s.req + n }),
  glyph: qty("R", n),
  tip: `${signed(n)} Req`,
});

export const addEnergy = (n: number): Effect => ({
  fn: (s) => ({ ...s, energy: s.energy + n }),
  glyph: qty("A", n),
  tip: `${signed(n)} Energy`,
});

export const addSyncBudget = (n: number): Effect => ({
  fn: (s) => ({ ...s, syncBudgetBonus: s.syncBudgetBonus + n }),
  glyph: qty("U", n),
  tip: `+${n} sync budget`,
});

/**
 * Advance the first active dock job by `n`. No-op if there are no active
 * jobs. Job completion side effects (rewardFn, jobsDiscard, strike-block
 * counter) come from `advanceActiveJob` so this matches Dock placement.
 */
export const addProgress = (n: number): Effect => ({
  fn: (s) => {
    if (s.activeJobs.length === 0) return s;
    return advanceActiveJob(s, s.activeJobs[0].id, n);
  },
  glyph: qty("V", n),
  tip: `+${n} dock job progress`,
});

/**
 * Add `n` extra sync-reward offer slots to the next sync. Stacks with
 * the base + per-job slot allowance computed in `endCycle`.
 */
export const addSyncRewardSlot = (n: number = 1): Effect => ({
  fn: (s) => ({ ...s, pendingSyncRewardBonus: s.pendingSyncRewardBonus + n }),
  glyph: n > 1 ? ["+", String(n), " sync pick"] : ["+1 sync pick"],
  tip: `+${n} sync reward slot at next sync`,
});

/**
 * Burn the card with the given id from collection. Used inside log
 * pick-one options that consume the source card as part of the choice.
 */
export const burnSelf = (cardId: string): Effect => ({
  fn: (s) => burnFromCollection(s, cardId),
  glyph: [["B"]],
  tip: "Burn this card",
});

// ── Influence (clamped to 5) ───────────────────────────────────────────

const INF_FACTION: Record<InfluenceKey, "corp" | "local" | "explore"> = {
  corpInf: "corp",
  localInf: "local",
  explorerInf: "explore",
};

const INF_LONG: Record<InfluenceKey, string> = {
  corpInf: "Corporate",
  localInf: "Local",
  explorerInf: "Explorer",
};

export const addInf = (key: InfluenceKey, n = 1): Effect => {
  const faction = INF_FACTION[key];
  const code = n >= 0 ? (`${faction}+` as const) : (`${faction}-` as const);
  return {
    fn: (s) => ({ ...s, [key]: Math.min(INFLUENCE_CAP, s[key] + n) }),
    glyph: [[code]],
    tip: `${signed(n)} ${INF_LONG[key]} influence`,
  };
};

export const spendInf = (key: InfluenceKey, n = 1): Effect => {
  const faction = INF_FACTION[key];
  return {
    fn: (s) => ({ ...s, [key]: Math.max(0, s[key] - n) }),
    glyph: [[`${faction}-` as const]],
    tip: `-${n} ${INF_LONG[key]} influence`,
  };
};

// ── Deck atoms ─────────────────────────────────────────────────────────

export const draw = (n = 1): Effect => ({
  fn: (s) => {
    const drawn = drawN(s, n);
    return { ...drawn, drawnThisCycle: drawn.drawnThisCycle + n };
  },
  glyph: qty("D", n),
  tip: `Draw ${n}`,
});

export const cycle = (): Effect => ({
  fn: (s) => s,
  glyph: [["W"]],
  tip: "Cycle: discard 1 (choose), draw 1",
});

/**
 * Cycle a potential opportunity: user chooses which market entry to
 * discard. Marker effect; runtime options are generated in game-logic
 * once the slot is triggered. The tip starts with "Cycle potential
 * opportunity" so card-builder can detect it via substring match.
 */
export const cycleMarket = (): Effect => ({
  fn: (s) => s, // Placeholder; real function is generated at dispatch time
  glyph: [["W"]],
  tip: "Cycle potential opportunity: remove a card, a new one will be placed",
});

/** Free a used slot: player chooses which occupied slot to un-occupy. Marker effect. */
export const freeSlot = (): Effect => ({
  fn: (s) => s,
  glyph: [["W"]],
  tip: "Free a used slot (choose 1 to un-occupy)",
});

/** Unlock a locked slot: player chooses which event-locked slot to unlock. Marker effect. */
export const unlockSlot = (): Effect => ({
  fn: (s) => s,
  glyph: [["W"]],
  tip: "Unlock a locked slot (choose 1 to unlock)",
});

/** Lock a specific slot (for event cards to prevent its use). */
export const lockSlot = (zoneId: string, slotIdx: number, reason: string): Effect => ({
  fn: (s) => ({
    ...s,
    lockedSlots: { ...s.lockedSlots, [`${zoneId}:${slotIdx}`]: reason },
  }),
  glyph: ["🔒"],
  tip: `Lock ${zoneId}:${slotIdx} (${reason})`,
});

/** Discard a card from hand: player chooses which OPP card to send to discard (no draw).. */
export const discardCard = (): Effect => ({
  fn: (s) => s,
  glyph: [["Z"]],
  tip: "Discard 1 from hand (choose)",
});

export const burn = (n = 1): Effect => ({
  fn: (s) => s,
  glyph: qty("X", n),
  tip: `Burn ${n} from collection (choose)`,
});

export const randomDiscard = (): Effect => ({
  fn: (s) => {
    const opps = s.hand.filter((c) => c.type !== "CREW");
    if (!opps.length) return s;
    const victim = opps[Math.floor(Math.random() * opps.length)];
    return {
      ...s,
      hand: s.hand.filter((c) => c.id !== victim.id),
      discard: [...s.discard, victim],
    };
  },
  glyph: [["Y"]],
  tip: "Discard 1 random card from hand",
});

export const randomBurnDiscard = (): Effect => ({
  fn: (s) => {
    const opps = s.discard.filter((c) => c.type !== "CREW");
    if (!opps.length) return s;
    const victim = opps[Math.floor(Math.random() * opps.length)];
    return burnFromCollection(s, victim.id);
  },
  glyph: [["X"]],
  tip: "Burn 1 random card from discard",
});

export const burnAfterPlay = (): Effect => ({
  fn: (s) => s,
  glyph: [["B"]],
  tip: "Burned after play",
});

export const addToDiscard = (card: Card): Effect => ({
  fn: (s) => {
    const newId = `${card.id}_${Date.now()}`;
    const newCard = { ...card, id: newId };
    return {
      ...s,
      discard: [...s.discard, newCard],
      collection: [...s.collection, newCard],
    };
  },
  glyph: [["D"], " ", card.name] as GlyphPart[],
  tip: `Gain ${card.name} (to discard)`,
});

/**
 * Push a fresh copy of `card` onto the front of the market row so the
 * player can hire / buy it next sync. Used by faction "recruit" cards
 * that surface a crew prospect rather than gain it directly.
 */
export const addToMarket = (card: Card): Effect => ({
  fn: (s) => {
    const newId = `${card.id}_${Date.now()}`;
    const fresh: Card = { ...card, id: newId };
    return { ...s, market: [fresh, ...s.market] };
  },
  glyph: ["+ ", card.name, " → market"] as GlyphPart[],
  tip: `Add ${card.name} to the top of the market row`,
});

export const modifySyncTarget = (delta: number): Effect => ({
  fn: (s) => ({ ...s, syncJobTarget: Math.max(1, s.syncJobTarget + delta) }),
  glyph: delta >= 0
    ? ([`+${delta}`, " target"] as GlyphPart[])
    : ([`${delta}`, " target"] as GlyphPart[]),
  tip: `${delta >= 0 ? "+" : ""}${delta} next sync target`,
});

/** Apply `then` if `check` passes, otherwise apply `else_`. */
export const ifElse = (
  check: StatePredicate,
  then: Effect,
  else_: Effect,
): Effect => ({
  fn: (s) => (check(s) ? then.fn(s) : else_.fn(s)),
  glyph: [...then.glyph, " or ", ...else_.glyph],
  tip: `${then.tip} or ${else_.tip}`,
});

const ALL_INF_KEYS: InfluenceKey[] = ["corpInf", "localInf", "explorerInf"];

/** Add `n` influence to a randomly chosen faction. */
export const addRandomInf = (n = 1): Effect => ({
  fn: (s) => {
    const key = ALL_INF_KEYS[Math.floor(Math.random() * ALL_INF_KEYS.length)];
    return { ...s, [key]: Math.min(INFLUENCE_CAP, s[key] + n) };
  },
  glyph: [["corp+"], " or ", ["local+"], " or ", ["explore+"]],
  tip: `+${n} random faction inf`,
});

// ── Cost atoms ─────────────────────────────────────────────────────────
// These deduct without validating; pair with the matching `hasX`
// predicate via `guard` to produce a safe cost.

export const payScrap = (n: number): Effect => ({
  fn: (s) => ({ ...s, scrap: s.scrap - n }),
  glyph: qty("S", n),
  tip: `-${n} Scrap`,
});

export const payParts = (n: number): Effect => ({
  fn: (s) => ({ ...s, parts: s.parts - n }),
  glyph: qty("P", n),
  tip: `-${n} Parts`,
});

export const payTech = (n: number): Effect => ({
  fn: (s) => ({ ...s, tech: s.tech - n }),
  glyph: qty("T", n),
  tip: `-${n} Tech`,
});

export const payMoney = (n: number): Effect => ({
  fn: (s) => ({ ...s, credits: s.credits - n }),
  glyph: qty("M", n),
  tip: `-${n} Money`,
});

// ── Resource predicates ────────────────────────────────────────────────

export const hasScrap = (n: number): StatePredicate => (s) => s.scrap >= n;
export const hasParts = (n: number): StatePredicate => (s) => s.parts >= n;
export const hasTech = (n: number): StatePredicate => (s) => s.tech >= n;
export const hasMoney = (n: number): StatePredicate => (s) => s.credits >= n;
export const hasInf =
  (key: InfluenceKey, n: number): StatePredicate =>
  (s) =>
    s[key] >= n;

/** True when the player has at least `n` cards in hand. */
export const hasCardInHand =
  (n = 1): StatePredicate =>
  (s) =>
    s.hand.length >= n;

/** Combine multiple predicates with AND — all must pass. */
export const and = (...checks: StatePredicate[]): StatePredicate =>
  (s) => checks.every((c) => c(s));

// ── Combinators ────────────────────────────────────────────────────────

function joinGlyphs(parts: GlyphPart[][]): GlyphPart[] {
  const nonEmpty = parts.filter((g) => g.length);
  const out: GlyphPart[] = [];
  nonEmpty.forEach((g, i) => {
    if (i > 0) out.push(" ");
    out.push(...g);
  });
  return out;
}

function joinTips(tips: string[]): string {
  return tips.filter((t) => t.length > 0).join(", ");
}

export function pipe(...effects: Effect[]): Effect {
  return {
    fn: (s: GameState) => effects.reduce((acc, e) => e.fn(acc), s),
    glyph: joinGlyphs(effects.map((e) => e.glyph)),
    tip: joinTips(effects.map((e) => e.tip)),
  };
}

export interface GuardOpts {
  gateLabel?: string;
  tipPrefix?: string;
}

export function guard(
  check: StatePredicate,
  inner: Effect,
  opts: GuardOpts = {},
): GuardedEffect {
  const gateLabel = opts.gateLabel;
  return {
    check,
    gateLabel,
    fn: inner.fn,
    glyph: inner.glyph,
    tip: opts.tipPrefix
      ? `${opts.tipPrefix} ${inner.tip}`
      : gateLabel
        ? `If ${gateLabel}: ${inner.tip}`
        : inner.tip,
  };
}

export function optional(
  inner: Effect | GuardedEffect,
): { kind: "optional"; inner: GuardedEffect } {
  const guarded: GuardedEffect =
    "check" in inner ? inner : { ...inner, check: () => true };
  return { kind: "optional", inner: guarded };
}

export function pickOne(
  options: PickOneOption[],
  opts: { header?: GlyphPart[] } = {},
): { kind: "pickOne"; options: PickOneOption[]; header?: GlyphPart[] } {
  return { kind: "pickOne", options, header: opts.header };
}

// ── Combo helpers ──────────────────────────────────────────────────────────

const COMBO_GLYPH: Record<"each" | "any" | "none", string> = {
  each: "∀",
  any: "∃",
  none: "∄",
};

function applyCombo(
  count: number,
  mode: "each" | "any" | "none",
  reward: Effect,
  s: GameState,
): GameState {
  if (mode === "each") {
    let t = s;
    for (let i = 0; i < count; i++) t = reward.fn(t);
    return t;
  }
  if (mode === "any") return count > 0 ? reward.fn(s) : s;
  return count === 0 ? reward.fn(s) : s;
}

/**
 * Combo by card name: scale reward by count of placed cards whose name includes nameFragment.
 * Mode: "each" = apply N times, "any" = apply once if ≥1, "none" = apply once if 0.
 */
export const comboByName = (
  nameFragment: string,
  mode: "each" | "any" | "none",
  reward: Effect,
): Effect => {
  const glyph: GlyphPart[] = [COMBO_GLYPH[mode], " ", nameFragment, " ", ...reward.glyph];
  const tipPrefix =
    mode === "each"
      ? `For each "${nameFragment}" card dispatched this turn`
      : mode === "any"
        ? `If any "${nameFragment}" card was dispatched this turn`
        : `If no "${nameFragment}" card was dispatched this turn`;
  return {
    fn: (s) => {
      const count = s.placed.filter((p) => p.card.name.includes(nameFragment)).length;
      return applyCombo(count, mode, reward, s);
    },
    glyph,
    tip: `${tipPrefix}: ${reward.tip}`,
  };
};

/**
 * Combo by zone: scale reward by count of placed cards dispatched to zoneId.
 */
export const comboByZone = (
  zoneId: string,
  zoneName: string,
  mode: "each" | "any" | "none",
  reward: Effect,
): Effect => {
  const glyph: GlyphPart[] = [COMBO_GLYPH[mode], " ", zoneName, " ", ...reward.glyph];
  const tipPrefix =
    mode === "each"
      ? `For each card dispatched to ${zoneName} this turn`
      : mode === "any"
        ? `If any card was dispatched to ${zoneName} this turn`
        : `If no card was dispatched to ${zoneName} this turn`;
  return {
    fn: (s) => {
      const count = s.placed.filter((p) => p.zoneId === zoneId).length;
      return applyCombo(count, mode, reward, s);
    },
    glyph,
    tip: `${tipPrefix}: ${reward.tip}`,
  };
};

/**
 * Combo by draw: scale reward by cards drawn this cycle.
 */
export const comboByDraw = (
  mode: "each" | "any" | "none",
  reward: Effect,
): Effect => {
  const glyph: GlyphPart[] = [COMBO_GLYPH[mode], " Draw ", ...reward.glyph];
  const tipPrefix =
    mode === "each"
      ? "For each card drawn this turn"
      : mode === "any"
        ? "If any card was drawn this turn"
        : "If no card was drawn this turn";
  return {
    fn: (s) => applyCombo(s.drawnThisCycle, mode, reward, s),
    glyph,
    tip: `${tipPrefix}: ${reward.tip}`,
  };
};

/**
 * Combo by current influence: scale reward by the player's current influence
 * with `key` (e.g. `s.corpInf`). Independent of `s.placed`, so it triggers
 * on the *standing* influence at dispatch time.
 */
export const comboByInf = (
  key: InfluenceKey,
  mode: "each" | "any" | "none",
  reward: Effect,
): Effect => {
  const faction = INF_FACTION[key];
  const glyph: GlyphPart[] = [
    COMBO_GLYPH[mode],
    " ",
    [`${faction}+` as const],
    " ",
    ...reward.glyph,
  ];
  const tipPrefix =
    mode === "each"
      ? `For each ${INF_LONG[key]} influence`
      : mode === "any"
        ? `If any ${INF_LONG[key]} influence`
        : `If no ${INF_LONG[key]} influence`;
  return {
    fn: (s) => applyCombo(s[key], mode, reward, s),
    glyph,
    tip: `${tipPrefix}: ${reward.tip}`,
  };
};

/**
 * Dispatch to Any Zone: allows this card to be placed in any zone (bypassing
 * normal zone restrictions) with no cost or slot check. The card gains only
 * the zone's faction influence bonus (+1 if the zone is a faction type).
 *
 * Renders as a dispatch effect with no glyph (it's a placement modifier, not
 * a resource gain). The actual zone selection happens in the UI layer.
 */
export const dispatchToAnyZone = (): Effect => ({
  fn: (s) => s,
  glyph: [],
  tip: "Can be dispatched to any zone. Gains only zone influence, no slot reward.",
});

export const noop = (): Effect => ({
  fn: (s) => s,
  glyph: [],
  tip: "",
});
