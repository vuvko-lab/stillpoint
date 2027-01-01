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
  newSupplyReq,
} from "./game-data";
import { SYNC_SHOP, ZONE_PROGRESS_BONUS, getBoardUpgradeSlots, upgradeCardEverywhere } from "./sync-shop";
import { addProgress } from "./effects";
import {
  getSyncReward,
  pickSyncRewardOffers,
  applySyncEntryRewards,
  runLastingRewardHooks,
  syncRewardOfferCount,
  syncRewardPickCount,
} from "./sync-rewards";
import { advanceActiveJob, burnFromCollection, calcOH, cycleMarketCard, drawN } from "./deck";
import { tutDebug } from "./tutorial-debug";
import { selectSyncEvents, SURVIVAL_CONFIG } from "./sync-events";
import { track } from "./analytics";
import {
  DECK_OVERHEAD_BUDGET,
  DOCK_STARTING_TARGET,
  HAND_SIZE,
  INFLUENCE_CAP,
  STARTING_RESOURCES,
  ENERGY_PER_CYCLE,
  RESERVE_MAX,
  SURVIVAL_JOB_BUDGET_START,
  SURVIVAL_JOB_BUDGET_PER_SYNC,
} from "./game-config";
import { SRV_JOB_POOL } from "./jobs";
import type {
  ActiveJob,
  Card,
  DispatchOption,
  GameState,
  GlyphPart,
  InfluenceKey,
  PendingDispatch,
  Slot,
  Zone,
} from "./types";

// Re-export deck primitives so existing consumers don't have to change
// import paths. Source lives in [./deck.ts](./deck.ts) to break the
// cycle with `effects.ts`.
export { advanceActiveJob, burnFromCollection, calcOH, cycleMarketCard, drawN } from "./deck";

/** Fresh game state — the `useState` initializer. */
export function initState(mode: "story" | "survival" = "story"): GameState {
  const isSurvival = mode === "survival";
  // Story mode is now a tutorial-flavored survival run: cycle 0 is the
  // scripted prep cycle (faction zones + docks locked via lockedSlots),
  // cycles 1–5 are free play with `s_basic_repairs` as the active job,
  // cycle 5 SYNC walks the player through the four tabs.
  const cycle = isSurvival ? 1 : 0;

  // Story mode: don't draw from JOBS — survival pipeline (with a forced
  // `s_basic_repairs` queued at the end of cycle 0) is what we want.
  const jobsDeck = isSurvival ? [] : [];

  const startRes = STARTING_RESOURCES[mode];
  const shuffledMkt = [...MKT].sort(() => Math.random() - 0.5);

  // Lock faction zones + docks during the tutorial prep cycle. Cleared
  // when `endCycle` advances 0 → 1.
  const lockedSlots: Record<string, string> = {};
  if (!isSurvival) {
    for (const zone of ZONES) {
      if (zone.type !== "faction" && zone.id !== "docks") continue;
      // Use the static slot count; the docks zone has no static slots,
      // and a tutorial-cycle zone-level guard in `placeCard` blocks
      // dispatches there regardless.
      zone.slots.forEach((_, i) => {
        lockedSlots[`${zone.id}:${i}`] = "Locked until next cycle";
      });
    }
  }

  const state: GameState = {
    mode,
    cycle,
    phase: isSurvival ? "draw" : "tutorial",
    tutStep: isSurvival ? 99 : 0,
    tutorialDeckTop: isSurvival ? [] : ["vol1"],
    collection: [...CREW, ...OPP].map((c) => ({ ...c })),
    crew: CREW.map((c) => ({ ...c })),
    deck: [...OPP].sort(() => Math.random() - 0.5),
    discard: [],
    hand: [],
    placed: [],
    logged: [],
    handSize: HAND_SIZE,
    energy: ENERGY_PER_CYCLE,
    energyMax: ENERGY_PER_CYCLE,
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
    lockedSlots,
    drawnThisCycle: 0,
    pendingDispatch: [],
    appliedSyncEvents: [],
    syncNumber: 0,
    syncBudgetBase: SURVIVAL_CONFIG.eventBudgetStart,
    syncMaxEvents: SURVIVAL_CONFIG.eventMaxEventsStart,
    syncBudgetBonus: 0,
    syncShopPurchases: {},
    cardUpgrades: {},
    boardUpgradeIds: [],
    zoneExtraCosts: {},
    freedSlotCosts: {},
    syncDebug: null,
    survivalJobBudgetBase: isSurvival ? SURVIVAL_JOB_BUDGET_START : SURVIVAL_JOB_BUDGET_START,
    deckBudget: DECK_OVERHEAD_BUDGET,
    cycleCapLifted: false,
    pendingSyncRewardOffers: [],
    pendingSyncRewardBonus: 0,
    syncRewardsPicked: [],
    activeSyncRewards: [],
    lastBlockUnfinishedJobs: [],
    log: [],
    sel: null,
  };
  // Survival: greedily fill the first block.
  // Story (tutorial): start with no active jobs and `syncJobTarget: 0`
  // so the cycle-0 sync passes (no expectation of dock work in prep).
  // The cycle-0 sync's job-draw will queue `s_basic_repairs` for the
  // next block — the docks zone unlocks at cycle 0 → 1 and the player
  // starts the actual work then.
  if (isSurvival) {
    const filled = fillSurvivalJobs(state, state.survivalJobBudgetBase);
    return { ...filled, syncJobTarget: filled.activeJobs.length };
  }
  return { ...state, syncJobTarget: 0 };
}

/**
 * Tutorial: advance `tutStep` based on a successful dispatch. Action
 * steps are detected here; informational banner steps advance via the
 * banner's "Got it" button (see `useTutorial`).
 */
export function advanceTutorialOnDispatch(
  s: GameState,
  cardId: string,
  zoneId: string,
): GameState {
  if (s.tutStep >= 99) return s;
  let next = s;
  if (s.tutStep === 3 && cardId === "vol1") next = { ...s, tutStep: 4 };
  else if (s.tutStep === 7 && cardId === "voss" && zoneId === "market") {
    next = { ...s, tutStep: 9 };
  } else if (s.tutStep === 9 && cardId === "chen") next = { ...s, tutStep: 10 };
  if (next !== s) {
    tutDebug("advanceTutorialOnDispatch", {
      cardId,
      zoneId,
      from: s.tutStep,
      to: next.tutStep,
    });
  }
  return next;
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
  if (zone.id === "docks") return s.activeJobs.flatMap((job) => jobToSlots(job));
  const extra = getBoardUpgradeSlots(s.boardUpgradeIds, zone.id);
  return extra.length ? [...zone.slots, ...extra] : zone.slots;
}

export function getDocksJobSlots(s: GameState): Array<{
  job: ActiveJob;
  slots: Slot[];
  slotOffset: number;
}> {
  let offset = 0;
  return s.activeJobs.map((job) => {
    const slots = jobToSlots(job);
    const group = { job, slots, slotOffset: offset };
    offset += slots.length;
    return group;
  });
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

/**
 * Start-of-cycle draw. Pulls crew back into hand, tops up from the deck,
 * resets per-cycle counters, advances phase to `dispatch`.
 */
export function drawPhase(s: GameState): GameState {
  let t: GameState = { ...s, hand: [], phase: "dispatch" };
  // Crew cards return to hand automatically — remove them from the discard
  // first so the reshuffle below doesn't pull them back into the deck.
  const crewIds = new Set(t.crew.map((c) => c.id));
  // Promote any CREW-typed cards sitting in discard (e.g. just hired from
  // the market) into the permanent roster before the discard filter runs.
  const newCrew = t.discard.filter(
    (c) => c.type === "CREW" && !crewIds.has(c.id),
  );
  if (newCrew.length > 0) {
    t.crew = [...t.crew, ...newCrew];
    for (const nc of newCrew) crewIds.add(nc.id);
  }
  t.discard = t.discard.filter((c) => !crewIds.has(c.id));
  const cr = t.crew.map((c) => ({ ...c }));
  const n = t.handSize - cr.length;
  // Seed crew first, then delegate non-crew draws to `drawN` so the
  // tutorial seed (`tutorialDeckTop`) can guarantee specific opening
  // cards. `drawN` handles its own discard reshuffle (crew-aware).
  t = { ...t, hand: cr };
  t = drawN(t, n);
  t.used = 0;
  t.req = 0;
  t.placed = [];
  t.logged = [];
  t.sel = null;
  t.energy = t.energyMax;
  t.usedSlots = {};
  t.drawnThisCycle = 0;
  t.pendingDispatch = [];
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
  if (ci === -1 || t.used >= t.energy) return t;
  const card = t.hand[ci];
  const zone = ZONES.find((z) => z.id === zoneId);
  if (!zone) return t;
  // Tutorial cycle-0: docks zone has no static slots, so the lockedSlots
  // seed cannot cover dispatches there. Block the zone explicitly while
  // the tutorial cycle is in progress.
  if (t.cycle === 0 && t.tutStep < 99 && zone.id === "docks") return t;

  // Dispatch to any zone: skip zone restriction, slot cost, and slot reward; just gain faction influence
  if (card.dispatchToAnyZone) {
    t.hand = t.hand.filter((_, i) => i !== ci);
    if (card.burnOnDispatch) {
      t = burnFromCollection(t, card.id);
    } else {
      t.discard = [...t.discard, card];
    }
    t.placed = [...t.placed, { card, zoneId, slot: "Any Zone" }];
    t.used++;
    t.sel = null;
    t.log = [...t.log, `→ ${card.name} · ${zone.name}`];
    track({ kind: "dispatched", cycle: t.cycle, card: card.name, cardId: card.id, zone: zone.name, slot: "Any Zone" });
    // Tutorial: detect Voss → Workshop
    t = advanceTutorialOnDispatch(t, card.id, zoneId);
    // Apply non-optional dispatch effect inline
    if (!card.dispatchOptional) {
      t = card.dispatchFn(t);
    }
    if (card.dispatchBonusFn) t = card.dispatchBonusFn(t);
    // Apply faction influence
    if (zone.type === "faction" && zone.fk) {
      const key = zone.fk as InfluenceKey;
      t[key] = Math.min(INFLUENCE_CAP, t[key] + 1);
    }
    return t;
  }

  if (!card.zones.includes(zoneId)) return t;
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

  // Lasting sync rewards (e.g. "Connections → +Corp") run after the
  // slot's normal reward so they stack on top.
  t = runLastingRewardHooks(t, zoneId);

  // Zone-wide board upgrades (Workshop Pipeline, Dock Tooling) grant +1
  // dock progress on every dispatch into the listed zone.
  for (const upgradeId of t.boardUpgradeIds) {
    if (ZONE_PROGRESS_BONUS[upgradeId] === zoneId) {
      t = addProgress(1).fn(t);
    }
  }

  if (zone.type === "faction" && zone.fk) {
    const key = zone.fk as InfluenceKey;
    t[key] = Math.min(INFLUENCE_CAP, t[key] + 1);
  }
  t.hand = t.hand.filter((_, i) => i !== ci);
  if (card.burnOnDispatch) {
    t = burnFromCollection(t, card.id);
  } else {
    t.discard = [...t.discard, card];
  }
  t.placed = [...t.placed, { card, zoneId, slot: sl.name }];
  t.usedSlots = { ...t.usedSlots, [sk]: card.name };
  t.used++;
  t.sel = null;
  t.log = [...t.log, `→ ${card.name} · ${zone.name}: ${sl.name}`];
  track({ kind: "dispatched", cycle: t.cycle, card: card.name, cardId: card.id, zone: zone.name, slot: sl.name });
  t = advanceTutorialOnDispatch(t, card.id, zoneId);

  // 1. Non-optional card dispatch fires inline before any deferred choices.
  if (!card.dispatchOptional) {
    t = card.dispatchFn(t);
  }
  if (card.dispatchBonusFn) t = card.dispatchBonusFn(t);

  // 2. Slot interactive effects — deferred to the player; resolve first.
  if (sl.cycleMarket && t.market.length > 0) {
    const options: DispatchOption[] = t.market.map((mktCard, idx) => ({
      label: [mktCard.name] as GlyphPart[],
      check: () => true,
      fn: (state: GameState) => cycleMarketCard(state, idx),
    }));
    const pending: PendingDispatch = {
      card: { ...card, name: `${sl.name} (Cycle Opportunity)` },
      desc: [["W"], " ", "Select potential opportunity to refresh"] as GlyphPart[],
      options,
      marketCycle: true,
    };
    t.pendingDispatch = [...t.pendingDispatch, pending];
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
      t.pendingDispatch = [...t.pendingDispatch, {
        card: { ...card, name: `${sl.name} (Free Slot)` },
        desc: [["W"], " ", "Select a slot to free"] as GlyphPart[],
        options,
      }];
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
      t.pendingDispatch = [...t.pendingDispatch, {
        card: { ...card, name: `${sl.name} (Unlock Slot)` },
        desc: [["W"], " ", "Select a slot to unlock"] as GlyphPart[],
        options,
      }];
    }
  } else if (sl.discardCard) {
    const handCards = t.hand;
    if (handCards.length > 0) {
      const options: DispatchOption[] = handCards.map((hc) => ({
        label: [hc.name] as GlyphPart[],
        check: () => true,
        card: hc,
        fn: (state: GameState) => {
          track({ kind: "hand_discarded", cycle: state.cycle, card: hc.name, cardId: hc.id });
          return { ...state, hand: state.hand.filter((c) => c.id !== hc.id), discard: [...state.discard, hc] };
        },
      }));
      t.pendingDispatch = [...t.pendingDispatch, {
        card: { ...card, name: `${sl.name} (Discard)` },
        desc: [["Z"], " ", "Choose a card to discard"] as GlyphPart[],
        options,
      }];
    }
  } else if (sl.cycleCard) {
    const handOpps = t.hand.filter((c) => c.type !== "CREW");
    if (handOpps.length > 0) {
      const options: DispatchOption[] = handOpps.map((hc) => ({
        label: [hc.name] as GlyphPart[],
        check: () => true,
        card: hc,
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
      t.pendingDispatch = [...t.pendingDispatch, {
        card: { ...card, name: `${sl.name} (Cycle)` },
        desc: [["W"], " ", "Choose a card to discard, then draw 1"] as GlyphPart[],
        options,
      }];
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
        card: bc,
        fn: (state: GameState) => {
          track({ kind: "burned", cycle: state.cycle, card: bc.name, cardId: bc.id, source: "effect" });
          return burnFromCollection(state, bc.id);
        },
      }));
      t.pendingDispatch = [...t.pendingDispatch, {
        card: { ...card, name: `${sl.name} (Burn)` },
        desc: [["X"], " ", "Choose a card to remove permanently"] as GlyphPart[],
        options,
      }];
    }
  }

  // 3. Optional card dispatch — deferred, resolves after slot effects.
  if (card.dispatchOptional) {
    let cardPending: PendingDispatch | null = null;
    if (card.cycleMarket) {
      if (t.market.length > 0) {
        const options: DispatchOption[] = t.market.map((mktCard, idx) => ({
          label: [mktCard.name] as GlyphPart[],
          check: () => true,
          fn: (state: GameState) => cycleMarketCard(state, idx),
        }));
        cardPending = { card, desc: card.disp, options, marketCycle: true };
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
        cardPending = { card, desc: card.disp, options };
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
        cardPending = { card, desc: card.disp, options };
      }
    } else if (card.discardCard) {
      const handOpps = t.hand.filter((c) => c.type !== "CREW");
      if (handOpps.length > 0) {
        const options: DispatchOption[] = handOpps.map((hc) => ({
          label: [hc.name] as GlyphPart[],
          check: () => true,
          card: hc,
          fn: (state: GameState) => ({
            ...state,
            hand: state.hand.filter((c) => c.id !== hc.id),
            discard: [...state.discard, hc],
          }),
        }));
        cardPending = { card, desc: card.disp, options };
      }
    } else if (card.cycleCard) {
      const handOpps = t.hand.filter((c) => c.type !== "CREW");
      if (handOpps.length > 0) {
        const options: DispatchOption[] = handOpps.map((hc) => ({
          label: [hc.name] as GlyphPart[],
          check: () => true,
          card: hc,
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
        cardPending = { card, desc: card.disp, options };
      }
    } else if (card.burnCard) {
      const burnable = [...t.hand, ...t.deck, ...t.discard].filter(
        (c) => c.type !== "CREW",
      );
      const seen = new Set<string>();
      const unique = burnable.filter((c) => !seen.has(c.id) && seen.add(c.id));
      if (unique.length > 0) {
        const options: DispatchOption[] = unique.map((bc) => ({
          label: [bc.name] as GlyphPart[],
          check: () => true,
          card: bc,
          fn: (state: GameState) => {
            track({ kind: "burned", cycle: state.cycle, card: bc.name, cardId: bc.id, source: "effect" });
            return burnFromCollection(state, bc.id);
          },
        }));
        cardPending = { card, desc: card.disp, options };
      }
    } else if (card.dispatchOptions) {
      const validOpts = card.dispatchOptions.filter((o) => o.check(t));
      if (validOpts.length > 0) {
        cardPending = { card, desc: card.disp, options: card.dispatchOptions };
      }
    } else {
      const canActivate = card.dispatchCheck ? card.dispatchCheck(t) : true;
      if (canActivate) cardPending = { card, desc: card.disp };
    }
    if (cardPending) t.pendingDispatch = [...t.pendingDispatch, cardPending];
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
  const handCards = t.hand;
  for (const c of handCards) t = c.logFn(t);
  const reqDelta = t.req - reqBefore;
  t.logged = [...handCards];
  // Move OPP cards to discard immediately. CREW cards return to hand
  // via drawPhase. burnOnLog cards leave the collection entirely.
  for (const c of handCards) {
    if (c.type !== "OPP") continue;
    if (c.burnOnLog) {
      t = burnFromCollection(t, c.id);
    } else {
      t.discard = [...t.discard, c];
    }
  }
  t.hand = [];
  t.sel = null;
  t.log = [...t.log, `✦ Log ${t.logged.length} cards → +${reqDelta} Req`];
  for (const c of t.logged) track({ kind: "logged", cycle: t.cycle, card: c.name, cardId: c.id });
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
  // Logged OPP cards already moved to discard / burned during logPhase.
  t.placed = [];
  t.logged = [];
  t.sel = null;
  t.usedSlots = {};
  t.pendingDispatch = [];

  // Tutorial: also fire a SYNC at the end of cycle 0 (the prep cycle).
  // The cycle-0 sync has 0 job target and no event draw (gated in
  // `selectSyncEvents`), so it's purely a guided tour through the tabs.
  const isTutorialPrepSync = t.cycle === 0 && t.tutStep < 99;
  if ((t.cycle > 0 && t.cycle % 5 === 0) || isTutorialPrepSync) {
    // The closing block's event modifiers and lasting rewards expire here,
    // before the next block's are rolled. `syncBudgetBonus` is left alone:
    // it holds budget earned during the block and counts in this audit.
    t = applySyncEntryRewards(t);
    t.activeSyncRewards = [];
    t.lockedSlots = {};
    t.zoneExtraCosts = {};
    t.freedSlotCosts = {};
    t.syncShopPurchases = {};
    const { events, state: afterEvents, debug } = selectSyncEvents(t);
    t = afterEvents;
    t.appliedSyncEvents = events;
    t.syncDebug = debug;
    // Sync reward picker state. Offer count = 1 base + 1 per completed
    // job + 1 if under budget + card-driven bonus. Pick count = 1 base
    // + 1 if all jobs cleared (see syncRewardPickCount).
    const oh = calcOH(t);
    const underBudget = oh <= t.deckBudget + t.syncBudgetBonus;
    const offerCount = syncRewardOfferCount(t, { underBudget });
    t.pendingSyncRewardOffers = pickSyncRewardOffers(offerCount);
    t.pendingSyncRewardBonus = 0;
    t.syncRewardsPicked = [];
    // Snapshot the still-incomplete jobs from the block being audited
    // before we draw new ones for the upcoming block — Review tab
    // reads this so the next-block jobs don't show up as "✗ not done".
    t.lastBlockUnfinishedJobs = t.activeJobs.map((j) => ({ ...j }));
    // Draw the upcoming block's dock jobs now so the SyncScreen Targets
    // tab can show them. The audit on resolve still uses the OLD
    // syncJobTarget; the target is updated to match the new activeJobs
    // at resolve time.
    if (isTutorialPrepSync) {
      // Tutorial prep sync: hardcode `s_basic_repairs` as the upcoming
      // block's only job so the Targets tab matches the scripted copy.
      const basic = SRV_JOB_POOL.find((j) => j.id === "s_basic_repairs");
      if (basic && !t.activeJobs.some((j) => j.id === basic.id)) {
        t = { ...t, activeJobs: [...t.activeJobs, { ...basic, progress: 0 }] };
      }
      // Park the step machine so `tut_email_targets` fires once the
      // sync screen is visible.
      if (t.tutStep < 16) t.tutStep = 16;
    } else {
      // Both story and survival now use the survival job pipeline; story
      // mode just begins with a tutorial-shaped first block.
      t.survivalJobBudgetBase += SURVIVAL_JOB_BUDGET_PER_SYNC;
      const roll = Math.floor(Math.random() * 3) - 1;
      t = fillSurvivalJobs(t, Math.max(0, t.survivalJobBudgetBase + roll));
    }
    t.phase = "sync";
    return t;
  }

  t.req = 0;
  const prevCycle = t.cycle;
  t.cycle++;
  t.phase = "draw";
  // Tutorial: clear cycle-0 zone lockdowns when advancing 0 → 1, and
  // park the step machine at 16 so the upcoming SYNC fires the
  // `tut_email_targets` knot.
  if (prevCycle === 0 && t.tutStep < 99) {
    t.lockedSlots = {};
    if (t.tutStep < 16) t.tutStep = 16;
  }
  return t;
}

/**
 * Apply dock audit + overhead, then advance to the next cycle.
 * Any shop purchases from the sync screen were already applied live.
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
    t.log = [...t.log, `✓ Sync passed (${t.jobsCompletedThisBlock}/${t.syncJobTarget} jobs)`];
  }
  t.jobsCompletedThisBlock = 0;
  t.pendingSyncRewardOffers = [];
  t.syncRewardsPicked = [];
  t.lastBlockUnfinishedJobs = [];

  const oh = calcOH(t);
  const overBudget = Math.max(0, oh - t.deckBudget - t.syncBudgetBonus);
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
  // Jobs were drawn at sync entry (in endCycle); sync the target to
  // whatever's now in activeJobs (story + survival share this path).
  t = { ...t, syncJobTarget: t.activeJobs.length };
  t.syncBudgetBonus = 0;
  t.syncShopPurchases = {};
  t.reserveBought = 0;
  t.req = 0;

  // Refresh market: discard all visible cards, reset market deck, draw 4 new
  t.market = [];
  t.marketDeck = [...MKT].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 4 && t.marketDeck.length > 0; i++) {
    const card = t.marketDeck.pop();
    if (card) t.market.push({ ...card });
  }

  const prevCycleSync = t.cycle;
  t.cycle++;
  t.phase = "draw";
  // Tutorial: clear cycle-0 lockdowns when leaving the prep cycle via
  // the SYNC path, and nudge the step machine past the SYNC walkthrough
  // so the post-sync Voss knot fires on the next `phase === "draw"` tick.
  if (prevCycleSync === 0 && t.tutStep < 99) {
    t.lockedSlots = {};
  }
  if (t.tutStep === 17) t.tutStep = 18;
  return t;
}

/**
 * Apply one of the player's sync-reward picks. Continue is gated on
 * `syncRewardsPicked.length === syncRewardPickCount(state)`. No-op if
 * the id isn't in the offer pool, has already been picked, or the
 * player has used all their picks.
 */
export function pickSyncReward(s: GameState, rewardId: string): GameState {
  const limit = syncRewardPickCount(s);
  if (s.syncRewardsPicked.length >= limit) return s;
  if (s.syncRewardsPicked.includes(rewardId)) return s;
  if (!s.pendingSyncRewardOffers.includes(rewardId)) return s;
  const reward = getSyncReward(rewardId);
  if (!reward) return s;
  let t = reward.effect.fn(s);
  t = {
    ...t,
    syncRewardsPicked: [...s.syncRewardsPicked, rewardId],
    log: [...t.log, `✦ Sync reward: ${reward.name}`],
  };
  return t;
}

/**
 * Purchase a sync shop item, optionally targeting a card (for "upgrade" kind).
 * Guards are enforced here; the UI is expected to disable unavailable items.
 */
export function takeSyncShopItem(
  s: GameState,
  itemId: string,
  targetCardId?: string,
): GameState {
  const item = SYNC_SHOP.find((i) => i.id === itemId);
  if (!item) return s;
  if (!item.check(s)) return s;
  const purchases = s.syncShopPurchases[itemId] ?? 0;
  if (item.kind !== "board" && item.maxPerSync > 0 && purchases >= item.maxPerSync) return s;

  let t: GameState;

  if (item.kind === "budget" || item.kind === "card") {
    t = item.apply!(s);
  } else if (item.kind === "upgrade") {
    if (!targetCardId) return s;
    if (!s.collection.some((c) => c.id === targetCardId)) return s;
    t = upgradeCardEverywhere(item.pay!(s), targetCardId, item.applyToCard!);
    t = {
      ...t,
      cardUpgrades: {
        ...t.cardUpgrades,
        [targetCardId]: [...(t.cardUpgrades[targetCardId] ?? []), itemId],
      },
    };
  } else {
    // board
    t = item.pay!(s);
    t = { ...t, boardUpgradeIds: [...t.boardUpgradeIds, itemId] };
  }

  return { ...t, syncShopPurchases: { ...t.syncShopPurchases, [itemId]: purchases + 1 } };
}

/** Refund the most recent Credit Budget purchase (budget kind only). */
export function refundSyncShopItem(s: GameState, itemId: string): GameState {
  const item = SYNC_SHOP.find((i) => i.id === itemId);
  if (!item || item.kind !== "budget" || !item.refund) return s;
  const purchases = s.syncShopPurchases[itemId] ?? 0;
  if (purchases === 0) return s;
  const t = item.refund(s);
  return { ...t, syncShopPurchases: { ...t.syncShopPurchases, [itemId]: purchases - 1 } };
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
    const reserveCard = newSupplyReq(`res${Date.now()}`);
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
    t.market = t.market.filter((_, j) => j !== i);
    t.log = [...t.log, `⊕ ${c.name} (${c.rc}R)`];
    track({ kind: "market_bought", cycle: t.cycle, card: c.name, cardId: c.id, rc: c.rc });
  }
  return t;
}
