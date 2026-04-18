/**
 * Pure game-state transitions. No React, no UI — these functions take a
 * `GameState` and return a new one. All imports into this module resolve
 * against [./types.ts](./types.ts), [./colors.ts](./colors.ts), and
 * [./game-data.ts](./game-data.ts); nothing in here reads from React state.
 *
 * The Zustand store (Phase 2 step 4) will wrap these with `set` to mutate
 * store state. Until then, App.jsx calls them directly via
 * `setState(transition(state, …))`.
 */

import { C } from "./colors";
import { CREW, OPP, MKT, ZONES } from "./game-data";
import type { Card, GameState, InfluenceKey, PendingDispatch } from "./types";

/** Pick a uniformly random integer in [0, n). */
function pickIndex(n: number): number {
  return Math.floor(Math.random() * n);
}

/**
 * Cycle a random hand card into the discard and draw 1 replacement.
 * If the hand is empty, just draws 1. Used by slot effects whose
 * reward glyph includes `["W"]` (discard → draw).
 */
export function cycleHand(state: GameState): GameState {
  if (!state.hand.length) return drawN(state, 1);
  const i = pickIndex(state.hand.length);
  const discarded = state.hand[i];
  return drawN(
    {
      ...state,
      hand: state.hand.filter((_, j) => j !== i),
      discard: [...state.discard, discarded],
    },
    1,
  );
}

/**
 * Permanently remove `n` random hand cards (no discard, no draw). The
 * `burn(n)` effect atom composes on top of this; slots that historically
 * coupled burn-then-draw now use `pipe(burn(1), draw(2))`.
 */
export function burnCards(state: GameState, n = 1): GameState {
  let t: GameState = { ...state, hand: [...state.hand] };
  for (let i = 0; i < n && t.hand.length; i++) {
    const idx = pickIndex(t.hand.length);
    t = { ...t, hand: t.hand.filter((_, j) => j !== idx) };
  }
  return t;
}

/**
 * Draw `n` cards from `state.deck` into `state.hand`, reshuffling the
 * discard (minus crew) when the deck runs dry. Returns a new state.
 */
export function drawN(state: GameState, n = 1): GameState {
  const t: GameState = {
    ...state,
    deck: [...state.deck],
    hand: [...state.hand],
    discard: [...state.discard],
  };
  for (let i = 0; i < n; i++) {
    if (!t.deck.length) {
      t.deck = t.discard
        .filter((c) => c.type !== "CREW")
        .sort(() => Math.random() - 0.5);
      t.discard = t.discard.filter((c) => c.type === "CREW");
    }
    const drawn = t.deck.pop();
    if (drawn) t.hand.push(drawn);
  }
  return t;
}

/** Fresh game state — the `useState` initializer. */
export function initState(): GameState {
  return {
    cycle: 0,
    phase: "tutorial",
    tutStep: 0,
    crew: CREW.map((c) => ({ ...c })),
    deck: [...OPP].sort(() => Math.random() - 0.5),
    discard: [],
    hand: [],
    placed: [],
    logged: [],
    handSize: 5,
    actions: 3,
    actionsMax: 3,
    used: 0,
    scrap: 4,
    parts: 2,
    tech: 0,
    credits: 5,
    req: 0,
    corpInf: 0,
    localInf: 0,
    explorerInf: 0,
    jobTarget: 6,
    jobProgress: 0,
    strikes: 0,
    market: MKT.map((c) => ({ ...c })),
    reserveBought: 0,
    reserveMax: 2,
    usedSlots: {},
    pendingDispatch: null,
    log: [],
    sel: null,
  };
}

/** Total overhead — crew + every OPP in deck/hand/discard/logged. */
export function calcOH(s: GameState): number {
  let t = 0;
  for (const c of s.crew) t += c.oh;
  for (const c of s.deck) t += c.oh;
  for (const c of s.discard) t += c.oh;
  for (const c of s.hand) if (c.type === "OPP") t += c.oh;
  for (const c of s.logged) if (c.type === "OPP") t += c.oh;
  return t;
}

/**
 * Start-of-cycle draw. Pulls crew back into hand, tops up from the deck,
 * resets per-cycle counters, advances phase to `dispatch`.
 */
export function drawPhase(s: GameState): GameState {
  const t: GameState = { ...s, hand: [], phase: "dispatch" };
  // Crew cards return to hand automatically — remove them from the discard
  // first so the reshuffle below doesn't pull them back into the deck.
  const crewIds = new Set(t.crew.map((c) => c.id));
  t.discard = t.discard.filter((c) => !crewIds.has(c.id));
  const cr = t.crew.map((c) => ({ ...c }));
  const n = t.handSize - cr.length;
  const drawn: Card[] = [];
  for (let i = 0; i < n; i++) {
    if (!t.deck.length) {
      t.deck = [...t.discard].sort(() => Math.random() - 0.5);
      t.discard = [];
    }
    const next = t.deck.pop();
    if (next) drawn.push(next);
  }
  t.hand = [...cr, ...drawn];
  t.used = 0;
  t.req = 0;
  t.placed = [];
  t.logged = [];
  t.sel = null;
  t.actions = t.actionsMax;
  t.usedSlots = {};
  t.pendingDispatch = null;
  return t;
}

/**
 * Play `cardId` from hand onto `zoneId:slotIdx`. No-op if the placement
 * fails any check (locked zone, wrong card type, exhausted actions, etc.).
 * Optional dispatch effects stage a `pendingDispatch`; non-optional ones
 * resolve inline.
 */
export function placeCard(
  s: GameState,
  cardId: string,
  zoneId: string,
  slotIdx: number,
): GameState {
  let t: GameState = { ...s };
  const ci = t.hand.findIndex((c) => c.id === cardId);
  if (ci === -1 || t.used >= t.actions) return t;
  const card = t.hand[ci];
  const zone = ZONES.find((z) => z.id === zoneId);
  if (!zone) return t;
  if (t.cycle === 0 && (zone.type === "faction" || zone.id === "docks"))
    return t;
  if (zoneId !== "docks" && !card.zones.includes(zoneId)) return t;
  if (zoneId === "shop" && card.type !== "CREW") return t;
  const sk = `${zoneId}:${slotIdx}`;
  if (t.usedSlots[sk]) return t;
  const sl = zone.slots[slotIdx];
  if (!sl || !sl.check(t)) return t;
  t = sl.pay(t);
  t = sl.fx(t);
  if (zone.type === "faction" && zone.fk) {
    const key = zone.fk as InfluenceKey;
    t[key] = Math.min(5, t[key] + 1);
  }
  t.hand = t.hand.filter((_, i) => i !== ci);
  t.discard = [...t.discard, card];
  t.placed = [...t.placed, { card, zoneId, slot: sl.name }];
  t.usedSlots = { ...t.usedSlots, [sk]: card.name };
  t.used++;
  t.sel = null;
  t.log = [...t.log, `→ ${card.name} · ${zone.name}: ${sl.name}`];
  // Tutorial: detect Voss → Workshop
  if (t.tutStep === 2 && card.id === "voss" && zoneId === "shop") t.tutStep = 3;
  if (card.dispatchOptional) {
    if (card.dispatchOptions) {
      const validOpts = card.dispatchOptions.filter((o) => o.check(t));
      if (validOpts.length > 0) {
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options: card.dispatchOptions,
        };
        t.pendingDispatch = pending;
      }
    } else {
      const canActivate = card.dispatchCheck ? card.dispatchCheck(t) : true;
      if (canActivate) t.pendingDispatch = { card, desc: card.disp };
    }
  } else {
    t = card.dispatchFn(t);
  }
  return t;
}

/**
 * Preview total Req the player would earn by logging the given cards
 * from the current state. Runs each `logFn` on a scratch copy and reads
 * the `req` delta — used by the HandArea header badge now that `addReq`
 * is the only source of log-phase Req.
 */
export function previewLogReq(cards: Card[], s: GameState): number {
  let t = s;
  for (const c of cards) t = c.logFn(t);
  return t.req - s.req;
}

/**
 * End the dispatch phase — run every hand card's `logFn`. Req is now
 * contributed by the `addReq(n)` atom inside each card's log Effect, so
 * the delta is recovered from `t.req` rather than summed from a per-card
 * field.
 */
export function logPhase(s: GameState): GameState {
  let t: GameState = { ...s, phase: "spending" };
  const reqBefore = t.req;
  for (const c of t.hand) t = c.logFn(t);
  const reqDelta = t.req - reqBefore;
  t.logged = [...t.hand];
  t.hand = [];
  t.sel = null;
  t.log = [...t.log, `✦ Log ${t.logged.length} cards → +${reqDelta} Req`];
  return t;
}

/**
 * Advance to the next cycle. Handles the 5-cycle sync audit (dock deadline,
 * overhead payment, corporate influence loss) before resetting per-cycle
 * state.
 */
export function endCycle(s: GameState): GameState {
  const t: GameState = { ...s };
  for (const c of t.logged) if (c.type === "OPP") t.discard.push(c);
  if (t.cycle > 0 && t.cycle % 5 === 0) {
    if (t.jobProgress < t.jobTarget) {
      t.strikes++;
      t.log = [...t.log, `⚠ STRIKE ${t.strikes}!`];
    } else {
      t.credits += 3;
      t.log = [...t.log, `✓ Job done! +3M`];
    }
    t.jobProgress = 0;
    t.jobTarget = Math.min(10, t.jobTarget + 1);
    const oh = calcOH(t);
    if (t.credits >= oh) {
      t.credits -= oh;
      t.log = [...t.log, `💰 Paid ${oh}M overhead`];
    } else {
      const d = oh - t.credits;
      t.credits = 0;
      const loss = Math.ceil(d / 2);
      t.corpInf = Math.max(0, t.corpInf - loss);
      t.log = [...t.log, `⚠ Overhead ${oh}M, short ${d}M! -${loss} Corp`];
      if (t.corpInf <= 0 && d > 0) {
        t.strikes++;
        t.log = [...t.log, `⚠ STRIKE (unpaid debt)!`];
      }
    }
    t.reserveBought = 0;
  }
  t.cycle++;
  t.phase = "draw";
  t.placed = [];
  t.logged = [];
  t.req = 0;
  t.sel = null;
  t.usedSlots = {};
  t.pendingDispatch = null;
  return t;
}

/**
 * Spend Req to buy from the market row, or `"reserve"` to mint a generic
 * Supply Req. card into the discard.
 */
export function buyCard(s: GameState, id: string): GameState {
  const t: GameState = { ...s };
  if (id === "reserve") {
    if (t.req < 2 || t.reserveBought >= t.reserveMax) return t;
    t.req -= 2;
    t.reserveBought++;
    t.discard.push({
      id: `res${Date.now()}`,
      type: "OPP",
      name: "Supply Req.",
      zones: ["market", "connect", "docks"],
      oh: 2,
      disp: ["+1", ["P"]],
      dispatchFn: (s2) => ({ ...s2, parts: s2.parts + 1 }),
      logE: ["+1", ["M"]],
      logFn: (s2) => ({ ...s2, credits: s2.credits + 1 }),
      accent: C.dim,
      tip: "Reserve card. Dispatch for Parts, Log for Money.",
    });
    t.log = [...t.log, `⊕ Supply Req. (2R)`];
  } else {
    const i = t.market.findIndex((c) => c.id === id);
    if (i === -1) return t;
    const c = t.market[i];
    if (c.rc === undefined || t.req < c.rc) return t;
    t.req -= c.rc;
    t.discard.push({ ...c, id: `${c.id}_${Date.now()}` });
    t.market = t.market.filter((_, j) => j !== i);
    t.log = [...t.log, `⊕ ${c.name} (${c.rc}R)`];
  }
  return t;
}
