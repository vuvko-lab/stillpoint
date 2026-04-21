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
  addParts,
  addReq,
  addScrap,
  addTech,
  guard,
  hasMoney,
  hasParts,
  hasScrap,
  hasTech,
  payMoney,
  payParts,
  payScrap,
  payTech,
  pipe,
} from "./effects";
import type { Effect, GuardedEffect } from "./effects";
import type { GameState, GlyphPart, Job, JobSlotDef } from "./types";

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

/** Job deck. Shuffled into `jobsDeck` on init; refilled into `activeJobs` (story mode only). */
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

// ── Survival mode job pool ─────────────────────────────────────────────────

function s(slotDef: JobSlotDef): JobSlotDef {
  return slotDef;
}

function glyphP(n: number): GlyphPart[] { return [["P", n]]; }
function glyphS(n: number): GlyphPart[] { return [["S", n]]; }
function glyphM(n: number): GlyphPart[] { return [["M", n]]; }
function glyphT(n: number): GlyphPart[] { return [["T", n]]; }

/**
 * Survival mode job pool. Jobs are selected greedily each cycle using a
 * budget that starts at 2 and increases by 2 per sync.
 * A job re-enters active once completed (continuous work model).
 */
export const SRV_JOB_POOL: Job[] = [
  {
    id: "s_basic_repairs",
    name: "Basic Repairs",
    budgetCost: 2,
    target: 6,
    progressPerDispatch: 1,
    rewardFn: addMoney(4).fn,
    rewardGlyph: addMoney(4).glyph,
    tip: "Routine hull patching. 6 progress to complete; pays 4M.",
    jobSlots: [
      s({
        costCheck: hasParts(1),
        costPay: payParts(1).fn,
        costGlyph: glyphP(1),
        costLabel: "1P",
        progressPerDispatch: 1,
      }),
      s({
        costCheck: (st: GameState) => hasScrap(2)(st) && hasParts(2)(st),
        costPay: pipe(payScrap(2), payParts(2)).fn,
        costGlyph: [...glyphS(2), ...glyphP(2)],
        costLabel: "2S 2P",
        progressPerDispatch: 2,
      }),
    ],
  },

  {
    id: "s_extra_maintenance",
    name: "Extra Maintenance",
    budgetCost: 1,
    target: 4,
    progressPerDispatch: 1,
    rewardFn: pipe(addMoney(2), addReq(1)).fn,
    rewardGlyph: pipe(addMoney(2), addReq(1)).glyph,
    tip: "System upkeep. 4 progress to complete; pays 2M + 1 Req.",
    jobSlots: [
      s({
        costCheck: hasParts(1),
        costPay: payParts(1).fn,
        costGlyph: glyphP(1),
        costLabel: "1P",
        progressPerDispatch: 1,
      }),
      s({
        costCheck: (st: GameState) => hasScrap(2)(st) && hasMoney(1)(st),
        costPay: pipe(payScrap(2), payMoney(1)).fn,
        costGlyph: [...glyphS(2), ...glyphM(1)],
        costLabel: "2S 1M",
        progressPerDispatch: 2,
      }),
    ],
  },

  {
    id: "s_inventarisation",
    name: "Inventarisation",
    budgetCost: 1,
    target: 3,
    progressPerDispatch: 1,
    rewardFn: addMoney(2).fn,
    rewardGlyph: addMoney(2).glyph,
    tip: "Cargo accounting. 3 progress to complete; pays 2M.",
    jobSlots: [
      s({
        costCheck: hasParts(1),
        costPay: payParts(1).fn,
        costGlyph: glyphP(1),
        costLabel: "1P",
        progressPerDispatch: 1,
      }),
      s({
        costCheck: (st: GameState) => hasScrap(1)(st) && hasMoney(4)(st),
        costPay: pipe(payScrap(1), payMoney(4)).fn,
        costGlyph: [...glyphS(1), ...glyphM(4)],
        costLabel: "1S 4M",
        progressPerDispatch: 3,
      }),
    ],
  },

  {
    id: "s_upgrade_module",
    name: "Upgrade a Module",
    budgetCost: 2,
    target: 4,
    progressPerDispatch: 1,
    rewardFn: pipe(addMoney(2), addTech(1)).fn,
    rewardGlyph: pipe(addMoney(2), addTech(1)).glyph,
    tip: "Improve station systems. 4 progress to complete; pays 2M + 1 Tech.",
    jobSlots: [
      s({
        costCheck: hasParts(1),
        costPay: payParts(1).fn,
        costGlyph: glyphP(1),
        costLabel: "1P",
        progressPerDispatch: 1,
      }),
      s({
        costCheck: hasTech(1),
        costPay: payTech(1).fn,
        costGlyph: glyphT(1),
        costLabel: "1T",
        progressPerDispatch: 4,
      }),
    ],
  },

  {
    id: "s_fabricate_module",
    name: "Fabricate a Module",
    budgetCost: 3,
    target: 8,
    progressPerDispatch: 1,
    rewardFn: pipe(addMoney(3), addTech(2)).fn,
    rewardGlyph: pipe(addMoney(3), addTech(2)).glyph,
    tip: "Build station hardware. 8 progress to complete; pays 3M + 2 Tech.",
    jobSlots: [
      s({
        costCheck: (st: GameState) => hasScrap(1)(st) && hasParts(1)(st),
        costPay: pipe(payScrap(1), payParts(1)).fn,
        costGlyph: [...glyphS(1), ...glyphP(1)],
        costLabel: "1S 1P",
        progressPerDispatch: 1,
      }),
      s({
        costCheck: (st: GameState) => hasScrap(5)(st) && hasParts(4)(st),
        costPay: pipe(payScrap(5), payParts(4)).fn,
        costGlyph: [...glyphS(5), ...glyphP(4)],
        costLabel: "5S 4P",
        progressPerDispatch: 4,
      }),
      s({
        costCheck: hasTech(1),
        costPay: payTech(1).fn,
        costGlyph: glyphT(1),
        costLabel: "1T",
        progressPerDispatch: 4,
      }),
    ],
  },

  {
    id: "s_scrap_ship",
    name: "Scrap a Ship",
    budgetCost: 1,
    target: 4,
    progressPerDispatch: 1,
    rewardFn: addMoney(2).fn,
    rewardGlyph: addMoney(2).glyph,
    tip: "Salvage derelict vessel. 4 progress to complete; pays 2M.",
    jobSlots: [
      s({
        progressPerDispatch: 1,
        extraFn: addScrap(1).fn,
        extraGlyph: glyphS(1),
      }),
      s({
        costCheck: hasMoney(2),
        costPay: payMoney(2).fn,
        costGlyph: glyphM(2),
        costLabel: "2M",
        progressPerDispatch: 2,
        extraFn: pipe(addScrap(2), addParts(1)).fn,
        extraGlyph: [...glyphS(2), ...glyphP(1)],
      }),
    ],
  },

  {
    id: "s_scrap_big_ship",
    name: "Scrap a Big Ship",
    budgetCost: 3,
    target: 12,
    progressPerDispatch: 1,
    rewardFn: pipe(addMoney(4), addReq(1)).fn,
    rewardGlyph: pipe(addMoney(4), addReq(1)).glyph,
    tip: "Salvage capital vessel. 12 progress to complete; pays 4M + 1 Req.",
    jobSlots: [
      s({
        progressPerDispatch: 1,
        extraFn: addScrap(1).fn,
        extraGlyph: glyphS(1),
      }),
      s({
        costCheck: hasMoney(2),
        costPay: payMoney(2).fn,
        costGlyph: glyphM(2),
        costLabel: "2M",
        progressPerDispatch: 2,
        extraFn: addScrap(4).fn,
        extraGlyph: glyphS(4),
      }),
      s({
        costCheck: (st: GameState) => hasMoney(6)(st) && hasScrap(2)(st),
        costPay: pipe(payMoney(6), payScrap(2)).fn,
        costGlyph: [...glyphM(6), ...glyphS(2)],
        costLabel: "6M 2S",
        progressPerDispatch: 4,
        extraFn: pipe(addParts(2), addTech(1)).fn,
        extraGlyph: [...glyphP(2), ...glyphT(1)],
      }),
    ],
  },
];
