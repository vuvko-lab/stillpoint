/**
 * Content builders that fold the `Effect` DSL in [./effects.ts](./effects.ts)
 * into the byte-compatible `Card` and `Slot` shapes consumed by
 * [./game-logic.ts](./game-logic.ts) and the React runtime.
 *
 * The builders exist so content definitions in [./game-data.ts](./game-data.ts)
 * can stay declarative (`dispatch: addParts(1)`) while the runtime keeps
 * its original `dispatchFn` / `logFn` closures and glyph arrays — no
 * adapter layer elsewhere in the codebase changes.
 */

import type { HexColor } from "./colors";
import type {
  Card,
  CardType,
  DispatchOption,
  GlyphPart,
  Slot,
  StateFn,
  StatePredicate,
} from "./types";
import type {
  DispatchSpec,
  Effect,
  GuardedEffect,
  LogOptionalEffect,
  LogSpec,
  PickOneOption,
} from "./effects";

const identity: StateFn = (s) => s;
const always: StatePredicate = () => true;

function isOptional(
  d: DispatchSpec,
): d is { kind: "optional"; inner: GuardedEffect } {
  return (d as { kind?: string }).kind === "optional";
}

function isPickOne(
  d: DispatchSpec,
): d is { kind: "pickOne"; options: PickOneOption[]; header?: GlyphPart[] } {
  return (d as { kind?: string }).kind === "pickOne";
}

function isLogPickOne(
  l: LogSpec,
): l is { kind: "logPickOne"; options: PickOneOption[]; header?: GlyphPart[] } {
  return (l as { kind?: string }).kind === "logPickOne";
}

function joinPickOneLabels(options: PickOneOption[]): GlyphPart[] {
  const out: GlyphPart[] = [];
  options.forEach((opt, i) => {
    if (i > 0) out.push(" or ");
    out.push(...opt.label);
  });
  return out;
}

export interface NewCardInput {
  id: string;
  type: CardType;
  name: string;
  title?: string;
  zones: string[];
  /** Requisition cost — market buy price in Req, sync overhead in Money. */
  rc: number;
  accent: HexColor;
  dispatch: DispatchSpec;
  log: LogSpec;
  /** Override the auto-derived dispatch glyph — use for arrow-joined labels. */
  disp?: GlyphPart[];
  /** Override the auto-derived log glyph. `null` suppresses the badge. */
  logE?: GlyphPart[] | null;
}

export function newCard(input: NewCardInput): Card {
  const {
    id,
    type,
    name,
    title,
    zones,
    rc,
    accent,
    dispatch,
    log,
    disp: dispOverride,
    logE: logEOverride,
  } = input;

  let dispatchFn: StateFn;
  let disp: GlyphPart[];
  let dispatchOptional: boolean | undefined;
  let dispatchCheck: StatePredicate | undefined;
  let dispatchOptions: DispatchOption[] | undefined;
  let dispatchToAnyZone: boolean | undefined;
  let cycleMarket: boolean | undefined;
  let freeSlot: boolean | undefined;
  let unlockSlot: boolean | undefined;
  let discardCard: boolean | undefined;
  let cycleCard: boolean | undefined;
  let burnCard: boolean | undefined;
  let burnOnDispatch: boolean | undefined;
  let burnOnLog: boolean | undefined;

  if (isOptional(dispatch)) {
    dispatchOptional = true;
    dispatchCheck = dispatch.inner.check;
    dispatchFn = dispatch.inner.fn;
    disp = dispatch.inner.glyph;
  } else if (isPickOne(dispatch)) {
    dispatchOptional = true;
    dispatchOptions = dispatch.options.map((o) => ({
      label: o.label,
      check: o.check,
      fn: o.effect.fn,
    }));
    dispatchFn = identity;
    disp = dispatch.header ?? joinPickOneLabels(dispatch.options);
  } else {
    dispatchFn = dispatch.fn;
    disp = dispatch.glyph;
    if (dispatch.tip.startsWith("Cycle potential opportunity")) {
      cycleMarket = true;
      dispatchOptional = true;
    }
    if (dispatch.tip === "Free a used slot (choose 1 to un-occupy)") {
      freeSlot = true;
      dispatchOptional = true;
    }
    if (dispatch.tip === "Unlock a locked slot (choose 1 to unlock)") {
      unlockSlot = true;
      dispatchOptional = true;
    }
    if (dispatch.tip === "Discard 1 from hand (choose)") {
      discardCard = true;
      dispatchOptional = true;
    }
    if (dispatch.tip.startsWith("Cycle: discard 1")) {
      cycleCard = true;
      dispatchOptional = true;
    }
    if (dispatch.tip.includes("from collection (choose)")) {
      burnCard = true;
      dispatchOptional = true;
    }
    if (dispatch.tip.includes("Burned after play")) {
      burnOnDispatch = true;
    }
    if (dispatch.tip === "Can be dispatched to any zone. Gains only zone influence, no slot reward.") {
      dispatchToAnyZone = true;
    }
  }

  if (dispOverride !== undefined) disp = dispOverride;

  const logIsPickOne = isLogPickOne(log);
  const logEffect: Effect | null = logIsPickOne ? null : (log as Effect);
  if (!logIsPickOne && (log as Effect).tip.includes("Burned after play")) {
    burnOnLog = true;
  }

  const derivedLogE: GlyphPart[] | null = logIsPickOne
    ? (log as { kind: "logPickOne"; options: PickOneOption[]; header?: GlyphPart[] }).header
        ?? joinPickOneLabels(
          (log as { kind: "logPickOne"; options: PickOneOption[] }).options,
        )
    : (logEffect && logEffect.glyph.length ? logEffect.glyph : null);
  const logE = logEOverride !== undefined ? logEOverride : derivedLogE;

  const card: Card = {
    id,
    type,
    name,
    zones,
    rc,
    disp,
    dispatchFn,
    logE,
    logFn: logEffect ? logEffect.fn : identity,
    accent,
  };
  if (title !== undefined) card.title = title;
  if (dispatchOptional) card.dispatchOptional = true;
  if (dispatchCheck) card.dispatchCheck = dispatchCheck;
  if (dispatchOptions) card.dispatchOptions = dispatchOptions;
  if (dispatchToAnyZone) card.dispatchToAnyZone = true;
  if (cycleMarket) card.cycleMarket = true;
  if (freeSlot) card.freeSlot = true;
  if (unlockSlot) card.unlockSlot = true;
  if (discardCard) card.discardCard = true;
  if (cycleCard) card.cycleCard = true;
  if (burnCard) card.burnCard = true;
  if (burnOnDispatch) card.burnOnDispatch = true;
  if (burnOnLog) card.burnOnLog = true;

  if (logIsPickOne) {
    const lp = log as { kind: "logPickOne"; options: PickOneOption[]; header?: GlyphPart[] };
    const logGlyph = logE ?? lp.header ?? joinPickOneLabels(lp.options);
    const options: DispatchOption[] = lp.options.map((o) => ({
      label: o.label,
      check: o.check,
      fn: o.effect.fn,
    }));
    card.logFn = (s) => ({
      ...s,
      pendingDispatch: [
        ...s.pendingDispatch,
        { card, desc: logGlyph, kind: "log" as const, options },
      ],
    });
  } else if (logEffect && (logEffect as LogOptionalEffect).optional) {
    const realLogFn = logEffect.fn;
    const logGlyph = logE ?? logEffect.glyph;
    card.logFn = (s) => ({
      ...s,
      pendingDispatch: [
        ...s.pendingDispatch,
        { card: { ...card, dispatchFn: realLogFn }, desc: logGlyph, kind: "log" as const },
      ],
    });
  }

  return card;
}

export interface NewSlotInput {
  name: string;
  /** Cost atom — `guard(hasX(n), payX(n), { gateLabel })`. */
  cost?: GuardedEffect;
  /** Additional non-cost gate (influence floor). */
  gate?: StatePredicate;
  gateLabel?: string;
  reward: Effect;
}

export function newSlot(input: NewSlotInput): Slot {
  const { name, cost, gate, gateLabel, reward } = input;
  const costCheck = cost?.check ?? always;
  const extraGate = gate ?? always;
  const check: StatePredicate = (s) => costCheck(s) && extraGate(s);
  const pay: StateFn = cost?.fn ?? identity;
  const costTxt: string | GlyphPart[] = cost ? cost.glyph : "Free";
  const costTip = cost?.tip ?? "";
  const cycleMarket = reward.tip.includes("Cycle potential opportunity");
  const freeSlot = reward.tip.includes("Free a used slot");
  const unlockSlot = reward.tip.includes("Unlock a locked slot");
  const discardCard =
    reward.tip.includes("Discard 1 from hand") ||
    costTip.includes("Discard 1 from hand");
  const cycleCard = reward.tip.includes("Cycle: discard 1");
  const burnCard = reward.tip.includes("from collection (choose)");
  const slot: Slot = {
    name,
    cost: cost ?? null,
    costTxt,
    reward: reward.glyph,
    check,
    pay,
    fx: reward.fn,
  };
  if (gateLabel) slot.gate = gateLabel;
  if (cycleMarket) slot.cycleMarket = true;
  if (freeSlot) slot.freeSlot = true;
  if (unlockSlot) slot.unlockSlot = true;
  if (discardCard) slot.discardCard = true;
  if (cycleCard) slot.cycleCard = true;
  if (burnCard) slot.burnCard = true;
  return slot;
}
