/**
 * Pool of positive sync-time effects. At each sync the player picks one
 * from a randomized subset; the offer count grows with completed jobs
 * (see `endCycle` for the formula). Card effects can add to the offer
 * count via `addSyncRewardSlot(n)`.
 */

import type { GameState, GlyphPart, StateFn } from "./types";
import { INFLUENCE_CAP } from "./game-config";

export interface SyncReward {
  id: string;
  name: string;
  desc: string;
  glyph: GlyphPart[];
  fn: StateFn;
}

const INF_KEYS = ["corpInf", "localInf", "explorerInf"] as const;

export const SYNC_REWARDS: SyncReward[] = [
  {
    id: "money_5",
    name: "Bonus Pay",
    desc: "Gain 5 Money.",
    glyph: [["M", 5]],
    fn: (s) => ({ ...s, credits: s.credits + 5 }),
  },
  {
    id: "tech_2",
    name: "Salvaged Tech",
    desc: "Gain 2 Tech.",
    glyph: [["T", 2]],
    fn: (s) => ({ ...s, tech: s.tech + 2 }),
  },
  {
    id: "scrap_5",
    name: "Scrap Find",
    desc: "Gain 5 Scrap.",
    glyph: [["S", 5]],
    fn: (s) => ({ ...s, scrap: s.scrap + 5 }),
  },
  {
    id: "budget_3",
    name: "Tax Break",
    desc: "+3 deck budget at the next sync audit.",
    glyph: [["U", 3]],
    fn: (s) => ({ ...s, syncBudgetBonus: s.syncBudgetBonus + 3 }),
  },
  {
    id: "rand_inf_2",
    name: "Goodwill",
    desc: "+2 influence with a random faction.",
    glyph: [["corp+"], " or ", ["local+"], " or ", ["explore+"]],
    fn: (s) => {
      const key = INF_KEYS[Math.floor(Math.random() * INF_KEYS.length)];
      return {
        ...s,
        [key]: Math.min(INFLUENCE_CAP, s[key] + 2),
      };
    },
  },
  {
    id: "energy_1",
    name: "Routine Optimisation",
    desc: "+1 max Energy permanently.",
    glyph: [["A"]],
    fn: (s) => ({
      ...s,
      energyMax: s.energyMax + 1,
      energy: s.energy + 1,
    }),
  },
];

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
 * Total offer count for the upcoming sync:
 *   1 base
 * + 1 per completed job
 * + 1 if all jobs were completed
 * + pendingSyncRewardBonus (from card effects)
 */
export function syncRewardOfferCount(s: GameState): number {
  const completed = s.jobsCompletedThisBlock;
  const all = completed >= s.syncJobTarget && s.syncJobTarget > 0;
  return 1 + completed + (all ? 1 : 0) + s.pendingSyncRewardBonus;
}
