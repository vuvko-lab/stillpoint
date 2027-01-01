/**
 * Pool of positive sync-time effects. At each sync the player picks N
 * from a randomized subset; the offer count grows with completed jobs
 * (see `endCycle` for the formula). Card effects can add to the offer
 * count via `addSyncRewardSlot(n)`.
 *
 * Lasting rewards push their id onto `state.activeSyncRewards` and
 * register a `SLOT_REWARD_HOOKS` entry; `placeCard` walks the active
 * list after a slot fires and applies any matching hook.
 * `endCycle` clears `activeSyncRewards` when the next sync opens, so lasting
 * bonuses span exactly one block.
 */

import {
  addInf,
  addMoney,
  addRandomInf,
  addScrap,
  addSyncBudget,
  addTech,
  type Effect,
} from "./effects";
const ENERGY_MAX_CAP = 8;
import type { GameState, GlyphPart, StateFn } from "./types";

export interface SyncReward {
  id: string;
  name: string;
  desc: string;
  /** Glyph row shown next to the reward title. */
  glyph: GlyphPart[];
  /** Effect applied when the player picks this reward. */
  effect: Effect;
  /** When set, hints that this reward installs a lasting hook of the given id. */
  lastingHook?: string;
}

/** Reward effect that boosts max energy, clamped to ENERGY_PER_CYCLE_MAX. */
const energyBoost: Effect = {
  fn: (s) => {
    const next = Math.min(ENERGY_MAX_CAP, s.energyMax + 1);
    return { ...s, energyMax: next, energy: s.energy + (next - s.energyMax) };
  },
  glyph: [["A"]],
  tip: "+1 max Energy",
};

const HAND_SIZE_CAP = 8;

/** Reward effect that permanently raises the hand-size draw target. */
const handSizeBoost: Effect = {
  fn: (s) => ({
    ...s,
    handSize: Math.min(HAND_SIZE_CAP, s.handSize + 1),
  }),
  glyph: ["+1 hand"],
  tip: "+1 hand size",
};

/** Effect builder: register a lasting-reward flag on `activeSyncRewards`. */
function installLastingFlag(flagId: string, glyph: GlyphPart[], tip: string): Effect {
  return {
    fn: (s) =>
      s.activeSyncRewards.includes(flagId)
        ? s
        : { ...s, activeSyncRewards: [...s.activeSyncRewards, flagId] },
    glyph,
    tip,
  };
}

/** Flag for Tax Break — pays out when the next sync opens. */
const TAX_BREAK_FLAG = "budget_3";

export const SYNC_REWARDS: SyncReward[] = [
  {
    id: "money_5",
    name: "Bonus Pay",
    desc: "Gain 5 Money.",
    glyph: addMoney(5).glyph,
    effect: addMoney(5),
  },
  {
    id: "tech_2",
    name: "Salvaged Tech",
    desc: "Gain 2 Tech.",
    glyph: addTech(2).glyph,
    effect: addTech(2),
  },
  {
    id: "scrap_5",
    name: "Scrap Find",
    desc: "Gain 5 Scrap.",
    glyph: addScrap(5).glyph,
    effect: addScrap(5),
  },
  {
    id: "budget_3",
    name: "Tax Break",
    desc: "+3 deck budget at the next sync audit.",
    glyph: addSyncBudget(3).glyph,
    effect: installLastingFlag(
      TAX_BREAK_FLAG,
      addSyncBudget(3).glyph,
      "+3 deck budget at the next sync audit",
    ),
    lastingHook: TAX_BREAK_FLAG,
  },
  {
    id: "rand_inf_2",
    name: "Goodwill",
    desc: "+2 influence with a random faction.",
    glyph: addRandomInf(2).glyph,
    effect: addRandomInf(2),
  },
  {
    id: "energy_1",
    name: "Routine Optimisation",
    desc: "+1 max Energy permanently.",
    glyph: energyBoost.glyph,
    effect: energyBoost,
  },
  {
    id: "hand_size_1",
    name: "Roster Expansion",
    desc: "+1 hand size permanently.",
    glyph: handSizeBoost.glyph,
    effect: handSizeBoost,
  },
  {
    id: "lasting_corp_connect",
    name: "Corporate Liaison",
    desc: "Each Connections slot you dispatch to this block also grants +1 Corporate influence.",
    glyph: [["corp+"]],
    effect: installLastingFlag(
      "lasting_corp_connect",
      [["corp+"]],
      "Corporate liaison: Connections slots also grant Corp influence",
    ),
    lastingHook: "lasting_corp_connect",
  },
];

/**
 * Hooks fired by `placeCard` after a slot's normal reward resolves.
 * Each takes the current state plus the zone id of the slot just used,
 * and returns the augmented state.
 */
export const SLOT_REWARD_HOOKS: Record<string, (s: GameState, zoneId: string) => GameState> = {
  lasting_corp_connect: (s, zoneId) =>
    zoneId === "connect" ? addInf("corpInf", 1).fn(s) : s,
};

/** Pay out rewards that were promised for "the next sync audit". */
export function applySyncEntryRewards(s: GameState): GameState {
  return s.activeSyncRewards.includes(TAX_BREAK_FLAG) ? addSyncBudget(3).fn(s) : s;
}

/** Apply every active lasting hook for the given slot dispatch. */
export const applyLastingRewardHooks: StateFn = (s) => s; // placeholder for typing
export function runLastingRewardHooks(
  s: GameState,
  zoneId: string,
): GameState {
  let t = s;
  for (const flag of t.activeSyncRewards) {
    const hook = SLOT_REWARD_HOOKS[flag];
    if (hook) t = hook(t, zoneId);
  }
  return t;
}

/**
 * Per-flag metadata for the slot tooltip / asterisk indicator.
 * `zones` is the list of zone ids the flag visibly affects; `line` is
 * the human-readable description shown on hover.
 */
export const LASTING_DESCRIPTIONS: Record<
  string,
  { zones: string[]; line: string }
> = {
  lasting_corp_connect: {
    zones: ["connect"],
    line: "Corporate Liaison: +1 Corp on dispatch",
  },
};

/** Lines describing every lasting reward that currently touches this zone. */
export function getActiveLastingLines(s: GameState, zoneId: string): string[] {
  return s.activeSyncRewards
    .map((flag) => LASTING_DESCRIPTIONS[flag])
    .filter((d): d is NonNullable<typeof d> => !!d && d.zones.includes(zoneId))
    .map((d) => d.line);
}

/**
 * Pick `count` unique rewards uniformly at random from `SYNC_REWARDS`.
 * Returns ids in pick order.
 */
export function pickSyncRewardOffers(count: number): string[] {
  const pool = [...SYNC_REWARDS];
  const out: string[] = [];
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0].id);
  }
  return out;
}

export function getSyncReward(id: string): SyncReward | null {
  return SYNC_REWARDS.find((r) => r.id === id) ?? null;
}

/**
 * Number of rewards the player gets to pick this sync:
 *   1 base
 * + 1 if all jobs were completed
 */
export function syncRewardPickCount(s: GameState): number {
  const allJobs =
    s.syncJobTarget > 0 && s.jobsCompletedThisBlock >= s.syncJobTarget;
  return 1 + (allJobs ? 1 : 0);
}

/**
 * Number of distinct reward options offered (pool to pick from):
 *   1 base
 * + 1 per completed job
 * + 1 if the deck overhead is at or under budget
 * + pendingSyncRewardBonus (from card effects)
 */
export function syncRewardOfferCount(
  s: GameState,
  opts: { underBudget?: boolean } = {},
): number {
  const completed = s.jobsCompletedThisBlock;
  const budgetBonus = opts.underBudget ? 1 : 0;
  return 1 + completed + budgetBonus + s.pendingSyncRewardBonus;
}
