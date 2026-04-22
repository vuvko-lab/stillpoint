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

import {
  CREW, OPP, MKT, ZONES,
  CREDIT_CARD_DEF,
  createFactionSupportCard,
  SUPPLY_REQ_DEF,
} from "./game-data";
import { burnFromCollection, calcOH, cycleMarketCard, drawN } from "./deck";
import { selectSyncEvents, SURVIVAL_CONFIG } from "./sync-events";
import { addToDiscard } from "./effects";
import {
  DECK_OVERHEAD_BUDGET,
  DOCK_STARTING_TARGET,
  HAND_SIZE,
  INFLUENCE_CAP,
  STARTING_RESOURCES,
  ACTIONS_PER_CYCLE,
  RESERVE_MAX,
  SURVIVAL_JOB_BUDGET_START,
  SURVIVAL_JOB_BUDGET_PER_SYNC,
} from "./game-config";
import { JOBS, SRV_JOB_POOL } from "./jobs";
import type {
  ActiveJob,
  Card,
  DispatchOption,
  GameState,
  GlyphPart,
  InfluenceKey,
  Job,
  PendingDispatch,
  Slot,
  Zone,
} from "./types";

// Re-export deck primitives so existing consumers don't have to change
// import paths. Source lives in [./deck.ts](./deck.ts) to break the
// cycle with `effects.ts`.
export { burnFromCollection, calcOH, cycleMarketCard, drawN } from "./deck";

/** Fresh game state — the `useState` initializer. */
export function initState(mode: "story" | "survival" = "story"): GameState {
  const isSurvival = mode === "survival";
  const cycle = isSurvival ? 1 : 0;

  const jobsDeck = isSurvival ? [] : [...JOBS].sort(() => Math.random() - 0.5);

  const startRes = STARTING_RESOURCES[mode];
  const shuffledMkt = [...MKT].sort(() => Math.random() - 0.5);

  const state: GameState = {
    mode,
    cycle,
    phase: isSurvival ? "draw" : "tutorial",
    tutStep: isSurvival ? 99 : 0,
    collection: [...CREW, ...OPP].map((c) => ({ ...c })),
    crew: CREW.map((c) => ({ ...c })),
    deck: [...OPP].sort(() => Math.random() - 0.5),
    discard: [],
    hand: [],
    placed: [],
    logged: [],
    handSize: HAND_SIZE,
    actions: ACTIONS_PER_CYCLE,
    actionsMax: ACTIONS_PER_CYCLE,
    used: 0,
    scrap: startRes.scrap,
    parts: startRes.parts,
    tech: startRes.tech,
    credits: startRes.credits,
    req: 0,
    corpInf: 0,
    localInf: 0,
    explorerInf: 0,
    jobsDeck,
    jobsDiscard: [],
    activeJobs: [],
    activeJobsMax: 3,
    jobsCompletedThisBlock: 0,
    syncJobTarget: DOCK_STARTING_TARGET,
    strikes: 0,
    market: shuffledMkt.slice(0, 4).map((c) => ({ ...c })),
    marketDeck: shuffledMkt.slice(4).map((c) => ({ ...c })),
    reserveBought: 0,
    reserveMax: RESERVE_MAX,
    usedSlots: {},
    lockedSlots: {},
    drawnThisCycle: 0,
    pendingDispatch: null,
    appliedSyncEvents: [],
    syncNumber: 0,
    syncBudgetBase: SURVIVAL_CONFIG.eventBudgetStart,
    syncMaxEvents: SURVIVAL_CONFIG.eventMaxEventsStart,
    syncCreditCardsTaken: 0,
    syncFactionCardsTaken: { corp: false, local: false, explorer: false },
    zoneExtraCosts: {},
    freedSlotCosts: {},
    syncDebug: null,
    survivalJobBudgetBase: isSurvival ? SURVIVAL_JOB_BUDGET_START : 0,
    deckBudget: DECK_OVERHEAD_BUDGET,
    log: [],
    sel: null,
  };
  if (!isSurvival) return state;
  const filled = fillSurvivalJobs(state, state.survivalJobBudgetBase);
  return { ...filled, syncJobTarget: filled.activeJobs.length };
}

/**
 * Draw `n` jobs from `jobsDeck` into `activeJobs`. Reshuffles `jobsDiscard`
 * back into the deck when the deck runs dry.
 */
export function drawJobs(s: GameState, n: number): GameState {
  if (n <= 0) return s;
  let deck = [...s.jobsDeck];
  let disc = [...s.jobsDiscard];
  const active = [...s.activeJobs];
  for (let i = 0; i < n; i++) {
    if (!deck.length) {
      if (!disc.length) break;
      deck = disc.sort(() => Math.random() - 0.5);
      disc = [];
    }
    const job = deck.pop();
    if (job) active.push({ ...job, progress: 0 });
  }
  return { ...s, jobsDeck: deck, jobsDiscard: disc, activeJobs: active };
}

/**
 * Synthesize zone slots. For most zones this is the static `zone.slots`
 * array; the Docks zone is dynamic — one or more slots per active job.
 */
export function getZoneSlots(s: GameState, zone: Zone): Slot[] {
  if (zone.id !== "docks") return zone.slots;
  return s.activeJobs.flatMap((job) => jobToSlots(job));
}

function jobToSlots(job: ActiveJob): Slot[] {
  if (!job.jobSlots?.length) return [jobToSlot(job)];
  return job.jobSlots.map((sd) => {
    const progressGlyph: GlyphPart[] =
      sd.progressPerDispatch === 1 ? [["V"]] : [["V", sd.progressPerDispatch]];
    const reward: GlyphPart[] = [
      ...(sd.extraGlyph ?? []),
      ...(sd.extraGlyph?.length ? ([" "] as GlyphPart[]) : []),
      ...progressGlyph,
    ];
    return {
      name: job.name,
      cost: null,
      costTxt: (sd.costGlyph ?? (sd.costLabel ?? "Free")) as string | GlyphPart[],
      reward,
      check: (st: GameState) => (sd.costCheck ? sd.costCheck(st) : true),
      pay: (st: GameState) => (sd.costPay ? sd.costPay(st) : st),
      fx: (st: GameState) => {
        const t2 = sd.extraFn ? sd.extraFn(st) : st;
        return advanceActiveJob(t2, job.id, sd.progressPerDispatch);
      },
      tip: job.tip,
    };
  });
}

function jobToSlot(job: ActiveJob): Slot {
  const costGlyph = job.costGlyph ?? null;
  const costTxt: string | GlyphPart[] = costGlyph ?? "Free";
  const reward: GlyphPart[] = [
    ...(job.progressPerDispatch === 1
      ? ([["V"]] as GlyphPart[])
      : ([["V", job.progressPerDispatch]] as GlyphPart[])),
  ];
  const check = (st: GameState): boolean => (job.costCheck ? job.costCheck(st) : true);
  const pay = (st: GameState): GameState => (job.costPay ? job.costPay(st) : st);
  const fx = (st: GameState): GameState => advanceActiveJob(st, job.id, job.progressPerDispatch);
  return {
    name: job.name,
    cost: null,
    costTxt,
    reward,
    check,
    pay,
    fx,
    tip: job.tip,
  };
}

/**
 * Survival mode: greedily fill active jobs from SRV_JOB_POOL up to `budget`.
 * Already-active jobs are preserved; the same job can re-enter once completed.
 */
function fillSurvivalJobs(s: GameState, budget: number): GameState {
  const activeIds = new Set(s.activeJobs.map((j) => j.id));
  const usedBudget = s.activeJobs.reduce((sum, j) => sum + (j.budgetCost ?? 0), 0);
  let remaining = budget - usedBudget;
  if (remaining <= 0) return s;
  const pool = [...SRV_JOB_POOL]
    .sort(() => Math.random() - 0.5)
    .sort((a, b) => (b.budgetCost ?? 1) - (a.budgetCost ?? 1));
  const toAdd: ActiveJob[] = [];
  for (const def of pool) {
    if (remaining <= 0) break;
    if (activeIds.has(def.id)) continue;
    if ((def.budgetCost ?? 1) > remaining) continue;
    remaining -= def.budgetCost ?? 1;
    toAdd.push({ ...def, progress: 0 });
  }
  return toAdd.length ? { ...s, activeJobs: [...s.activeJobs, ...toAdd] } : s;
}

/**
 * Advance the active job with `jobId` by `n` progress. If the new progress
 * meets or exceeds the target, fire the reward, increment the
 * block-completion counter, and move the job to the discard pile.
 */
export function advanceActiveJob(
  s: GameState,
  jobId: string,
  n: number,
): GameState {
  const idx = s.activeJobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return s;
  const job = s.activeJobs[idx];
  const newProgress = job.progress + n;
  if (newProgress < job.target) {
    const next: ActiveJob = { ...job, progress: newProgress };
    const activeJobs = [...s.activeJobs];
    activeJobs[idx] = next;
    return { ...s, activeJobs };
  }
  let t: GameState = {
    ...s,
    activeJobs: s.activeJobs.filter((_, i) => i !== idx),
    jobsDiscard: [...s.jobsDiscard, stripActive(job)],
    jobsCompletedThisBlock: s.jobsCompletedThisBlock + 1,
    log: [...s.log, `✓ Dock job complete: ${job.name}`],
  };
  t = job.rewardFn(t);
  return t;
}

function stripActive(j: ActiveJob): Job {
  const { progress: _progress, ...rest } = j;
  return rest;
}

/**
 * Start-of-cycle draw. Pulls crew back into hand, tops up from the deck,
 * resets per-cycle counters, advances phase to `dispatch`.
 */
export function drawPhase(s: GameState): GameState {
  let t: GameState = { ...s, hand: [], phase: "dispatch" };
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
  t.drawnThisCycle = 0;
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
  if (t.lockedSlots[sk]) return t;
  const slots = getZoneSlots(t, zone);
  const sl = slots[slotIdx];

  // Freed slot: skip resource cost but still apply reward
  const isFreed = !!t.freedSlotCosts[sk];
  if (!isFreed) {
    if (!sl || !sl.check(t)) return t;
    t = sl.pay(t);
  } else if (!sl) {
    return t;
  }

  // Zone extra costs applied by events (checked after slot cost)
  const zoneExtra = t.zoneExtraCosts[zoneId];
  if (zoneExtra) {
    if (zoneExtra.creditCost && t.credits < zoneExtra.creditCost) return s;
    if (zoneExtra.scrapCost && t.scrap < zoneExtra.scrapCost) return s;
    if (zoneExtra.creditCost) t.credits -= zoneExtra.creditCost;
    if (zoneExtra.scrapCost) t.scrap -= zoneExtra.scrapCost;
  }

  // Apply zone slot reward (may include cycleMarket)
  t = sl.fx(t);

  if (zone.type === "faction" && zone.fk) {
    const key = zone.fk as InfluenceKey;
    t[key] = Math.min(INFLUENCE_CAP, t[key] + 1);
  }
  t.hand = t.hand.filter((_, i) => i !== ci);
  if (card.burnAfterPlay) {
    t = burnFromCollection(t, card.id);
  } else {
    t.discard = [...t.discard, card];
  }
  t.placed = [...t.placed, { card, zoneId, slot: sl.name }];
  t.usedSlots = { ...t.usedSlots, [sk]: card.name };
  t.used++;
  t.sel = null;
  t.log = [...t.log, `→ ${card.name} · ${zone.name}: ${sl.name}`];
  // Tutorial: detect Voss → Workshop
  if (t.tutStep === 2 && card.id === "voss" && zoneId === "shop") t.tutStep = 3;

  // Handle zone slot cycleMarket reward (create choice UI)
  if (sl.cycleMarket && t.market.length > 0) {
    const options: DispatchOption[] = t.market.map((mktCard, idx) => ({
      label: [mktCard.name] as GlyphPart[],
      check: () => true,
      fn: (state: GameState) => cycleMarketCard(state, idx),
    }));
    const pending: PendingDispatch = {
      card: { ...card, name: `${sl.name} (Market Cycle)` },
      desc: [["W"], " ", "Select market card to refresh"] as GlyphPart[],
      options,
    };
    t.pendingDispatch = pending;
  } else if (sl.freeSlot) {
    const occupiedKeys = Object.keys(t.usedSlots);
    if (occupiedKeys.length > 0) {
      const options: DispatchOption[] = occupiedKeys.map((key) => {
        const [zid, sidxStr] = key.split(":");
        const z = ZONES.find((z2) => z2.id === zid);
        const sidx = parseInt(sidxStr, 10);
        const targetSlots = getZoneSlots(t, z!);
        const slotName = targetSlots[sidx]?.name ?? key;
        return {
          label: [`${z?.name ?? zid} · ${slotName}`] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => {
            const { [key]: _, ...rest } = state.usedSlots;
            return { ...state, usedSlots: rest };
          },
        };
      });
      const pending: PendingDispatch = {
        card: { ...card, name: `${sl.name} (Free Slot)` },
        desc: [["W"], " ", "Select a slot to free"] as GlyphPart[],
        options,
      };
      t.pendingDispatch = pending;
    }
  } else if (sl.unlockSlot) {
    const lockedKeys = Object.keys(t.lockedSlots);
    if (lockedKeys.length > 0) {
      const options: DispatchOption[] = lockedKeys.map((key) => {
        const [zid, sidxStr] = key.split(":");
        const z = ZONES.find((z2) => z2.id === zid);
        const sidx = parseInt(sidxStr, 10);
        const targetSlots = getZoneSlots(t, z!);
        const slotName = targetSlots[sidx]?.name ?? key;
        const reason = t.lockedSlots[key];
        return {
          label: [`${z?.name ?? zid} · ${slotName} (${reason})`] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => {
            const { [key]: _, ...rest } = state.lockedSlots;
            return { ...state, lockedSlots: rest };
          },
        };
      });
      const pending: PendingDispatch = {
        card: { ...card, name: `${sl.name} (Unlock Slot)` },
        desc: [["W"], " ", "Select a slot to unlock"] as GlyphPart[],
        options,
      };
      t.pendingDispatch = pending;
    }
  } else if (sl.discardCard) {
    const handOpps = t.hand.filter((c) => c.type !== "CREW");
    if (handOpps.length > 0) {
      const options: DispatchOption[] = handOpps.map((hc) => ({
        label: [hc.name] as GlyphPart[],
        check: () => true,
        fn: (state: GameState) => ({
          ...state,
          hand: state.hand.filter((c) => c.id !== hc.id),
          discard: [...state.discard, hc],
        }),
      }));
      const pending: PendingDispatch = {
        card: { ...card, name: `${sl.name} (Discard)` },
        desc: [["X"], " ", "Choose a card to discard"] as GlyphPart[],
        options,
      };
      t.pendingDispatch = pending;
    }
  } else if (sl.cycleCard) {
    const handOpps = t.hand.filter((c) => c.type !== "CREW");
    if (handOpps.length > 0) {
      const options: DispatchOption[] = handOpps.map((hc) => ({
        label: [hc.name] as GlyphPart[],
        check: () => true,
        fn: (state: GameState) =>
          drawN(
            {
              ...state,
              hand: state.hand.filter((c) => c.id !== hc.id),
              discard: [...state.discard, hc],
              drawnThisCycle: state.drawnThisCycle + 1,
            },
            1,
          ),
      }));
      const pending: PendingDispatch = {
        card: { ...card, name: `${sl.name} (Cycle)` },
        desc: [["W"], " ", "Choose a card to discard, then draw 1"] as GlyphPart[],
        options,
      };
      t.pendingDispatch = pending;
    }
  } else if (sl.burnCard) {
    const burnable = [
      ...t.hand,
      ...t.deck,
      ...t.discard,
    ].filter((c) => c.type !== "CREW");
    const seen = new Set<string>();
    const unique = burnable.filter((c) => !seen.has(c.id) && seen.add(c.id));
    if (unique.length > 0) {
      const options: DispatchOption[] = unique.map((bc) => ({
        label: [bc.name] as GlyphPart[],
        check: () => true,
        fn: (state: GameState) => burnFromCollection(state, bc.id),
      }));
      const pending: PendingDispatch = {
        card: { ...card, name: `${sl.name} (Burn)` },
        desc: [["X"], " ", "Choose a card to remove permanently"] as GlyphPart[],
        options,
      };
      t.pendingDispatch = pending;
    }
  } else if (card.dispatchOptional) {
    if (card.cycleMarket) {
      // Generate market cycling options dynamically
      if (t.market.length > 0) {
        const options: DispatchOption[] = t.market.map((mktCard, idx) => ({
          label: [mktCard.name] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => cycleMarketCard(state, idx),
        }));
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.freeSlot) {
      const occupiedKeys = Object.keys(t.usedSlots);
      if (occupiedKeys.length > 0) {
        const options: DispatchOption[] = occupiedKeys.map((key) => {
          const [zid, sidxStr] = key.split(":");
          const z = ZONES.find((z2) => z2.id === zid);
          const sidx = parseInt(sidxStr, 10);
          const targetSlots = getZoneSlots(t, z!);
          const slotName = targetSlots[sidx]?.name ?? key;
          return {
            label: [`${z?.name ?? zid} · ${slotName}`] as GlyphPart[],
            check: () => true,
            fn: (state: GameState) => {
              const { [key]: _, ...rest } = state.usedSlots;
              return { ...state, usedSlots: rest };
            },
          };
        });
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.unlockSlot) {
      const lockedKeys = Object.keys(t.lockedSlots);
      if (lockedKeys.length > 0) {
        const options: DispatchOption[] = lockedKeys.map((key) => {
          const [zid, sidxStr] = key.split(":");
          const z = ZONES.find((z2) => z2.id === zid);
          const sidx = parseInt(sidxStr, 10);
          const targetSlots = getZoneSlots(t, z!);
          const slotName = targetSlots[sidx]?.name ?? key;
          const reason = t.lockedSlots[key];
          return {
            label: [`${z?.name ?? zid} · ${slotName} (${reason})`] as GlyphPart[],
            check: () => true,
            fn: (state: GameState) => {
              const { [key]: _, ...rest } = state.lockedSlots;
              return { ...state, lockedSlots: rest };
            },
          };
        });
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.discardCard) {
      const handOpps = t.hand.filter((c) => c.type !== "CREW");
      if (handOpps.length > 0) {
        const options: DispatchOption[] = handOpps.map((hc) => ({
          label: [hc.name] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => ({
            ...state,
            hand: state.hand.filter((c) => c.id !== hc.id),
            discard: [...state.discard, hc],
          }),
        }));
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.cycleCard) {
      const handOpps = t.hand.filter((c) => c.type !== "CREW");
      if (handOpps.length > 0) {
        const options: DispatchOption[] = handOpps.map((hc) => ({
          label: [hc.name] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) =>
            drawN(
              {
                ...state,
                hand: state.hand.filter((c) => c.id !== hc.id),
                discard: [...state.discard, hc],
                drawnThisCycle: state.drawnThisCycle + 1,
              },
              1,
            ),
        }));
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.burnCard) {
      const burnable = [
        ...t.hand,
        ...t.deck,
        ...t.discard,
      ].filter((c) => c.type !== "CREW");
      const seen = new Set<string>();
      const unique = burnable.filter((c) => !seen.has(c.id) && seen.add(c.id));
      if (unique.length > 0) {
        const options: DispatchOption[] = unique.map((bc) => ({
          label: [bc.name] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => burnFromCollection(state, bc.id),
        }));
        const pending: PendingDispatch = {
          card,
          desc: card.disp,
          options,
        };
        t.pendingDispatch = pending;
      }
    } else if (card.dispatchOptions) {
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
 * End-of-cycle cleanup and transition. On non-sync cycles, advances directly
 * to the next cycle. On sync cycles (every 5), pauses at `phase = "sync"`
 * to show the sync screen. The actual sync resolution happens in
 * `resolveSyncAndAdvance`.
 */
export function endCycle(s: GameState): GameState {
  let t: GameState = { ...s };
  for (const c of t.logged) {
    if (c.type === "OPP") {
      if (c.burnAfterPlay) {
        t = burnFromCollection(t, c.id);
      } else {
        t.discard = [...t.discard, c];
      }
    }
  }
  t.placed = [];
  t.logged = [];
  t.sel = null;
  t.usedSlots = {};
  t.pendingDispatch = null;

  if (t.cycle > 0 && t.cycle % 5 === 0) {
    t.syncCreditCardsTaken = 0;
    t.syncFactionCardsTaken = { corp: false, local: false, explorer: false };
    const { events, state: afterEvents, debug } = selectSyncEvents(t);
    t = afterEvents;
    t.appliedSyncEvents = events;
    t.syncDebug = debug;
    t.phase = "sync";
    return t;
  }

  t.req = 0;
  t.cycle++;
  t.phase = "draw";
  if (t.mode !== "survival" && t.cycle > 0)
    t = drawJobs(t, t.activeJobsMax - t.activeJobs.length);
  return t;
}

/**
 * Apply dock audit + overhead, then advance to the next cycle.
 * Any Emergency Credit / Faction Support cards were already applied live
 * on the sync screen via takeSyncCreditCard / takeSyncFactionCard.
 */
export function resolveSyncAndAdvance(s: GameState): GameState {
  let t = { ...s };
  t.appliedSyncEvents = [];
  t.syncDebug = null;

  if (t.jobsCompletedThisBlock < t.syncJobTarget) {
    t.strikes++;
    t.log = [
      ...t.log,
      `⚠ STRIKE ${t.strikes}! (${t.jobsCompletedThisBlock}/${t.syncJobTarget} jobs)`,
    ];
  } else {
    t.credits += SURVIVAL_CONFIG.syncPassBonus;
    t.log = [
      ...t.log,
      `✓ Sync passed. +${SURVIVAL_CONFIG.syncPassBonus}M`,
    ];
  }
  t.jobsCompletedThisBlock = 0;
  if (t.mode !== "survival") {
    t.syncJobTarget = Math.min(
      SURVIVAL_CONFIG.jobTargetMax,
      t.syncJobTarget + SURVIVAL_CONFIG.jobTargetEscalation,
    );
  }

  const oh = calcOH(t);
  const overBudget = Math.max(0, oh - t.deckBudget);
  if (overBudget === 0) {
    t.log = [...t.log, `✓ Deck within budget (${oh}/${t.deckBudget} REQ)`];
  } else if (t.credits >= overBudget) {
    t.credits -= overBudget;
    t.log = [...t.log, `💰 Paid ${overBudget}M overbudget (${oh}/${t.deckBudget} REQ)`];
  } else {
    const d = overBudget - t.credits;
    t.credits = 0;
    const loss = Math.ceil(d * SURVIVAL_CONFIG.overheadPenaltyRatio);
    t.corpInf = Math.max(0, t.corpInf - loss);
    t.log = [...t.log, `⚠ Overbudget ${oh}/${t.deckBudget} REQ, short ${d}M! -${loss} Corp`];
    if (t.corpInf <= 0 && d > 0) {
      t.strikes++;
      t.log = [...t.log, `⚠ STRIKE (unpaid debt)!`];
    }
  }

  t.syncNumber++;
  t.syncBudgetBase += SURVIVAL_CONFIG.eventBudgetPerSync;
  t.syncMaxEvents += SURVIVAL_CONFIG.eventMaxEventsPerSync;
  if (t.mode === "survival") {
    t.survivalJobBudgetBase += SURVIVAL_JOB_BUDGET_PER_SYNC;
    const roll = Math.floor(Math.random() * 3) - 1; // -1, 0, +1
    t = fillSurvivalJobs(t, Math.max(0, t.survivalJobBudgetBase + roll));
    t = { ...t, syncJobTarget: t.activeJobs.length };
  }
  t.syncCreditCardsTaken = 0;
  t.syncFactionCardsTaken = { corp: false, local: false, explorer: false };
  t.zoneExtraCosts = {};
  t.freedSlotCosts = {};
  t.reserveBought = 0;
  t.req = 0;

  // Refresh market: discard all visible cards, reset market deck, draw 4 new
  t.market = [];
  t.marketDeck = [...MKT].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 4 && t.marketDeck.length > 0; i++) {
    const card = t.marketDeck.pop();
    if (card) t.market.push({ ...card });
  }

  t.cycle++;
  t.phase = "draw";
  if (t.mode !== "survival" && t.cycle > 0)
    t = drawJobs(t, t.activeJobsMax - t.activeJobs.length);
  return t;
}

/** Take an Emergency Credit card during the sync screen (max 2 per sync). */
export function takeSyncCreditCard(s: GameState): GameState {
  if (s.syncCreditCardsTaken >= 2) return s;
  const card = { ...CREDIT_CARD_DEF, id: `credit_${Date.now()}` };
  let t = addToDiscard(card).fn(s);
  t.syncCreditCardsTaken++;
  return t;
}

/** Spend 4 faction influence to take a Faction Support card (once per faction per sync). */
export function takeSyncFactionCard(
  s: GameState,
  faction: "corp" | "local" | "explorer",
): GameState {
  const fk = faction === "corp" ? "corpInf" : faction === "local" ? "localInf" : "explorerInf";
  if (s[fk] < 4 || s.syncFactionCardsTaken[faction]) return s;
  let t: GameState = { ...s, [fk]: s[fk] - 4 };
  const card = createFactionSupportCard(faction);
  t = addToDiscard(card).fn(t);
  t.syncFactionCardsTaken = { ...t.syncFactionCardsTaken, [faction]: true };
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
    const reserveCard = { ...SUPPLY_REQ_DEF, id: `res${Date.now()}` };
    t.discard = [...t.discard, reserveCard];
    t.collection = [...t.collection, reserveCard];
    t.log = [...t.log, `⊕ Supply Req. (2R)`];
  } else {
    const i = t.market.findIndex((c) => c.id === id);
    if (i === -1) return t;
    const c = t.market[i];
    if (t.req < c.rc) return t;
    t.req -= c.rc;
    const bought: Card = { ...c, id: `${c.id}_${Date.now()}` };
    t.discard.push(bought);
    t.collection = [...t.collection, bought];
    let newMarket = t.market.filter((_, j) => j !== i);
    let newMarketDeck = [...t.marketDeck];
    // Draw replacement from marketDeck
    if (newMarketDeck.length > 0) {
      const replacement = newMarketDeck.pop();
      if (replacement) {
        newMarket = [...newMarket, replacement];
      }
    }
    t.market = newMarket;
    t.marketDeck = newMarketDeck;
    t.log = [...t.log, `⊕ ${c.name} (${c.rc}R)`];
  }
  return t;
}
