/**
 * Jobs manifest + builder. A `Job` is a data-driven dock task with a
 * target, per-dispatch cost, and completion reward. The Docks zone
 * synthesizes slots from the player's active jobs at dispatch time — see
 * [game-logic.ts](./game-logic.ts) `getZoneSlots`.
 *
 * The builder keeps the authoring surface declarative (pass in `Effect`
 * atoms from [./effects.ts](./effects.ts)) while emitting the decoupled
 * `Job` shape from [./types.ts](./types.ts), which avoids a circular
 * import between types and effects.
 */

import {
  addInf,
  addMoney,
  addReq,
  addScrap,
  guard,
  hasParts,
  hasScrap,
  payParts,
  payScrap,
  pipe,
} from "./effects";
import type { Effect, GuardedEffect } from "./effects";
import type { GameState, GlyphPart, Job } from "./types";

export interface NewJobInput {
  id: string;
  name: string;
  target: number;
  progressPerDispatch?: number;
  /** Optional per-dispatch cost (guard + pay packaged). */
  cost?: GuardedEffect;
  reward: Effect;
  tip: string;
  /** Override auto-derived reward glyph. */
  rewardGlyph?: GlyphPart[];
}

export function newJob(input: NewJobInput): Job {
  const {
    id,
    name,
    target,
    progressPerDispatch = 1,
    cost,
    reward,
    tip,
    rewardGlyph,
  } = input;
  const job: Job = {
    id,
    name,
    target,
    progressPerDispatch,
    rewardFn: reward.fn,
    rewardGlyph: rewardGlyph ?? reward.glyph,
    tip,
  };
  if (cost) {
    job.costCheck = cost.check;
    job.costPay = cost.fn;
    job.costGlyph = cost.glyph;
    if (cost.gateLabel) job.costLabel = cost.gateLabel;
  }
  return job;
}

/** Job deck. Shuffled into `jobsDeck` on init; refilled into `activeJobs`. */
export const JOBS: Job[] = [
  newJob({
    id: "j_salvage",
    name: "Salvage Run",
    target: 3,
    reward: pipe(addMoney(4), addReq(1)),
    tip: "Standard cargo recovery. 3 dispatches to complete; pays 4 Money + 1 Req.",
  }),
  newJob({
    id: "j_repair",
    name: "Hull Repair",
    target: 2,
    cost: guard(hasParts(1), payParts(1), { gateLabel: "1 P" }),
    reward: pipe(addMoney(6), addInf("corpInf", 1)),
    tip: "Spend 1 Part per dispatch. 2 dispatches for 6 Money + 1 Corporate influence.",
  }),
  newJob({
    id: "j_cleanup",
    name: "Deck Cleanup",
    target: 2,
    cost: guard(hasScrap(1), payScrap(1), { gateLabel: "1 S" }),
    reward: pipe(addMoney(3), addReq(2)),
    tip: "Spend 1 Scrap per dispatch. 2 dispatches for 3 Money + 2 Req.",
  }),
  newJob({
    id: "j_priority",
    name: "Priority Freight",
    target: 4,
    reward: pipe(addMoney(7), addReq(2)),
    tip: "Long haul. 4 dispatches to complete; pays 7 Money + 2 Req.",
  }),
  newJob({
    id: "j_inspection",
    name: "Safety Inspection",
    target: 2,
    reward: pipe(addMoney(3), addInf("localInf", 1)),
    tip: "Quick job. 2 dispatches for 3 Money + 1 Local influence.",
  }),
  newJob({
    id: "j_retrofit",
    name: "Retrofit Install",
    target: 3,
    cost: guard(hasParts(1), payParts(1), { gateLabel: "1 P" }),
    reward: pipe(addMoney(8), addInf("corpInf", 1)),
    tip: "Spend 1 Part per dispatch. 3 dispatches for 8 Money + 1 Corporate influence.",
  }),
];

/**
 * Survival mode: Generate a single "dock clock" job with 6 escalating patches.
 * Each patch requires more resources and grants 1 scrap on completion.
 * - Patch 1: 1P → 1 scrap (basic)
 * - Patch 2: 2S 2P → 1 scrap
 * - Patch 3: 3S 3P → 1 scrap
 * - ...up to 6 patches total for one complete "clock"
 */
export function generateSurvivalClockJob(clockId: number): Job[] {
  const patches: Job[] = [];
  for (let i = 1; i <= 6; i++) {
    const patchId = `s_clock_${clockId}_p${i}`;
    const scrapCost = i > 1 ? i : 0;
    const partsCost = i;

    let cost: GuardedEffect | undefined;
    let costLabel = `${partsCost}P`;

    if (scrapCost > 0) {
      costLabel = `${scrapCost}S ${partsCost}P`;
      const costEffect = pipe(payScrap(scrapCost), payParts(partsCost));
      const costCheck = (s: GameState) => hasScrap(scrapCost)(s) && hasParts(partsCost)(s);
      cost = guard(costCheck, costEffect, { gateLabel: costLabel });
    } else {
      const costEffect = payParts(partsCost);
      const costCheck = hasParts(partsCost);
      cost = guard(costCheck, costEffect, { gateLabel: costLabel });
    }

    patches.push(
      newJob({
        id: patchId,
        name: `Clock ${clockId}-${i}`,
        target: 1,
        cost,
        reward: addScrap(1),
        tip: `Patch ${i}/6 of dock clock ${clockId}.`,
        rewardGlyph: [["S", 1]],
      })
    );
  }
  return patches;
}

/**
 * Survival mode: Generate all dock clocks for a given sync cycle.
 * Sync N has N dock clocks (Sync 1: 1 clock, Sync 2: 2 clocks, etc.)
 */
export function generateSurvivalJobsForSync(syncCycle: number): Job[] {
  const jobs: Job[] = [];
  for (let i = 1; i <= syncCycle; i++) {
    jobs.push(...generateSurvivalClockJob(i));
  }
  return jobs;
}
