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

import { burnCards, cycleHand, drawN } from "./game-logic";
import type {
  GameState,
  GlyphPart,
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

const signed = (n: number): string => (n >= 0 ? `+${n}` : `${n}`);

// ── Resource add atoms ─────────────────────────────────────────────────

export const addScrap = (n: number): Effect => ({
  fn: (s) => ({ ...s, scrap: s.scrap + n }),
  glyph: [signed(n), ["S"]],
  tip: `${signed(n)} Scrap`,
});

export const addParts = (n: number): Effect => ({
  fn: (s) => ({ ...s, parts: s.parts + n }),
  glyph: [signed(n), ["P"]],
  tip: `${signed(n)} Parts`,
});

export const addTech = (n: number): Effect => ({
  fn: (s) => ({ ...s, tech: s.tech + n }),
  glyph: [signed(n), ["T"]],
  tip: `${signed(n)} Tech`,
});

export const addMoney = (n: number): Effect => ({
  fn: (s) => ({ ...s, credits: s.credits + n }),
  glyph: [signed(n), ["M"]],
  tip: `${signed(n)} Money`,
});

export const addReq = (n: number): Effect => ({
  fn: (s) => ({ ...s, req: s.req + n }),
  glyph: [["R", n]],
  tip: `${signed(n)} Req`,
});

export const addActions = (n: number): Effect => ({
  fn: (s) => ({ ...s, actions: s.actions + n }),
  glyph: n === 1 ? [["A"]] : [["A", n]],
  tip: `${signed(n)} Action${n === 1 ? "" : "s"}`,
});

export const addJobProgress = (n: number): Effect => ({
  fn: (s) => ({ ...s, jobProgress: s.jobProgress + n }),
  glyph: n === 1 ? [["V"]] : [["V", n]],
  tip: `${signed(n)} Dock Progress`,
});

// ── Influence (clamped to 5) ───────────────────────────────────────────

const INF_SHORT: Record<InfluenceKey, string> = {
  corpInf: "Corp",
  localInf: "Local",
  explorerInf: "Exp",
};

const INF_LONG: Record<InfluenceKey, string> = {
  corpInf: "Corporate",
  localInf: "Local",
  explorerInf: "Explorer",
};

export const addInf = (key: InfluenceKey, n = 1): Effect => ({
  fn: (s) => ({ ...s, [key]: Math.min(5, s[key] + n) }),
  glyph: [`${signed(n)} ${INF_SHORT[key]} inf`],
  tip: `${signed(n)} ${INF_LONG[key]} influence`,
});

// ── Deck atoms ─────────────────────────────────────────────────────────

export const draw = (n = 1): Effect => ({
  fn: (s) => drawN(s, n),
  glyph: [["D", n]],
  tip: `Draw ${n}`,
});

export const cycle = (): Effect => ({
  fn: cycleHand,
  glyph: [["W"]],
  tip: "Cycle (discard 1, draw 1)",
});

export const burn = (n = 1): Effect => ({
  fn: (s) => burnCards(s, n),
  glyph: [["X", n]],
  tip: `Burn ${n}`,
});

// ── Cost atoms ─────────────────────────────────────────────────────────
// These deduct without validating; pair with the matching `hasX`
// predicate via `guard` to produce a safe cost.

export const payScrap = (n: number): Effect => ({
  fn: (s) => ({ ...s, scrap: s.scrap - n }),
  glyph: [`${n}`, ["S"]],
  tip: `-${n} Scrap`,
});

export const payParts = (n: number): Effect => ({
  fn: (s) => ({ ...s, parts: s.parts - n }),
  glyph: [`${n}`, ["P"]],
  tip: `-${n} Parts`,
});

export const payTech = (n: number): Effect => ({
  fn: (s) => ({ ...s, tech: s.tech - n }),
  glyph: [`${n}`, ["T"]],
  tip: `-${n} Tech`,
});

export const payMoney = (n: number): Effect => ({
  fn: (s) => ({ ...s, credits: s.credits - n }),
  glyph: [`${n}`, ["M"]],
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

export const noop = (): Effect => ({
  fn: (s) => s,
  glyph: [],
  tip: "",
});
