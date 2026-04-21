/**
 * Roguelike sync event pool and scaling config for survival mode.
 * Edit this file to tune difficulty and add events — no changes to game-logic needed.
 */

import { calcOH } from "./deck";
import { INFLUENCE_CAP } from "./game-config";
import {
  addMoney,
  addParts,
  addScrap,
  addTech,
  lockSlot,
  modifySyncTarget,
  noop,
  payMoney,
  payParts,
  payScrap,
  pipe,
} from "./effects";
import type { GameState, SyncEvent } from "./types";

// ── Scaling config ─────────────────────────────────────────────────────────
// All numbers are here. Change freely; resolveSyncAndAdvance reads from this object.

export const SURVIVAL_CONFIG = {
  /** Credits earned when dock quota is met. */
  syncPassBonus: 3,
  /** Job-target increase after each sync. */
  jobTargetEscalation: 1,
  /** Hard ceiling on job target. */
  jobTargetMax: 5,
  /**
   * Corp-influence lost = Math.ceil(shortfall * overheadPenaltyRatio).
   * 0.5 → 1 inf per 2M short (rounded up).
   */
  overheadPenaltyRatio: 0.5,
};

// ── Event pool ─────────────────────────────────────────────────────────────

export const SYNC_EVENTS: SyncEvent[] = [
  {
    id: "supply_cache",
    title: "Supply Cache Found",
    desc: "A maintenance crew found a forgotten supply locker near the docks.",
    weight: 3,
    choices: [
      { header: "Take Scrap", effect: addScrap(4) },
      { header: "Take Parts", effect: addParts(2) },
    ],
  },

  {
    id: "emergency_liquidation",
    title: "Emergency Liquidation",
    desc: "Corporate accounting flagged your overhead — you're short on money this sync.",
    weight: 2,
    condition: (s) => s.credits < calcOH(s),
    choices: [
      {
        header: "Sell scrap",
        available: (s) => s.scrap >= 3,
        effect: pipe(payScrap(3), addMoney(4)),
      },
      {
        header: "Sell parts",
        available: (s) => s.parts >= 2,
        effect: pipe(payParts(2), addMoney(5)),
      },
      { header: "Accept shortfall", effect: noop() },
    ],
  },

  {
    id: "tech_drop",
    title: "Salvage Windfall",
    desc: "Explorers returned with unusual components from the outer ring.",
    weight: 1,
    minSync: 2,
    choices: [{ header: "Take Tech", effect: addTech(1) }],
  },

  {
    id: "corp_audit",
    title: "Corporate Efficiency Review",
    desc: "A corporate rep is doing the rounds.",
    weight: 2,
    minSync: 2,
    choices: [
      {
        header: "Pay for goodwill",
        available: (s) => s.credits >= 3,
        effect: pipe(payMoney(3), {
          fn: (s) => ({ ...s, corpInf: Math.min(INFLUENCE_CAP, s.corpInf + 1) }),
          glyph: [["corp+"]],
          tip: "+1 Corp inf",
        }),
      },
      { header: "Ignore them", effect: noop() },
    ],
  },

  {
    id: "demand_spike",
    title: "Demand Spike",
    desc: "Dock orders surged last block. The next quota is harder.",
    weight: 1,
    minSync: 3,
    choices: [{ header: "Accept harder quota", effect: modifySyncTarget(1) }],
  },

  {
    id: "zone_lockdown",
    title: "Station Lockdown",
    desc: "An incident report triggered a temporary sector restriction.",
    weight: 1,
    minSync: 2,
    choices: [
      { header: "Market Browse locked", effect: lockSlot("market", 0, "Lockdown") },
      { header: "Connections Ask Around locked", effect: lockSlot("connect", 0, "Lockdown") },
    ],
  },
];

// ── Picker ─────────────────────────────────────────────────────────────────

export function pickSyncEvent(s: GameState, syncNumber: number): SyncEvent | null {
  const eligible = SYNC_EVENTS.filter(
    (e) => (!e.minSync || syncNumber >= e.minSync) && (!e.condition || e.condition(s)),
  );
  if (!eligible.length) return null;
  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const e of eligible) {
    r -= e.weight;
    if (r <= 0) return e;
  }
  return eligible[eligible.length - 1];
}
