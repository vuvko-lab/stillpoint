/**
 * Budget-driven sync event pool for survival mode.
 *
 * Each sync, a budget is rolled and events are greedily selected from
 * SYNC_EVENT_POOL until the budget or maxEvents limit is reached.
 * Events with positive cost are bad for the player; negative cost events
 * are good and add back to the remaining budget (potentially enabling more events).
 *
 * Add new events by appending entries to SYNC_EVENT_POOL — no other changes needed.
 */

import { ZONES } from "./game-data";
import {
  createInterestingVisitorCard,
  createUnintendedConsequencesCard,
} from "./game-data";
import { addToDiscard } from "./effects";
import type { AppliedSyncEvent, GameState, SyncEventDef } from "./types";

// ── Scaling config ─────────────────────────────────────────────────────────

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

  // Event budget
  /** Starting event budget (sync 1). */
  eventBudgetStart: 1,
  /** Budget added per sync. */
  eventBudgetPerSync: 2,
  /** Starting max events per sync. */
  eventMaxEventsStart: 1,
  /** Max events added per sync. */
  eventMaxEventsPerSync: 1,
  /** Min random roll added to budget each sync. */
  eventBudgetRollMin: -2,
  /** Max random roll added to budget each sync (inclusive). */
  eventBudgetRollMax: 1,
};

// ── Zone helpers ────────────────────────────────────────────────────────────

const FACTION_ZONES = ["corp", "local", "explore"] as const;
const FACTION_KEYS = ["corp", "local", "explorer"] as const;
const ALL_ZONES = ["corp", "local", "explore", "market", "connect"] as const;

/** True if the zone already has any sync modification (extra cost or any locked slot). */
function isZoneModified(z: string, s: GameState): boolean {
  if (s.zoneExtraCosts[z]) return true;
  return Object.keys(s.lockedSlots).some((key) => key.startsWith(`${z}:`));
}

/** Slot keys whose static cost is small enough to be waived by the gate-removal event. */
const REMOVABLE_GATE_SLOTS: string[] = [
  "market:1", // Bargain Bin — 2M
  "shop:0",   // Fabricate — 1S
];

// ── Event pool ─────────────────────────────────────────────────────────────

export const SYNC_EVENT_POOL: SyncEventDef[] = [
  // ── Negative events (+cost = bad) ─────────────────────────────────────
  {
    id: "zone_credit_gate",
    title: "Emergency Surcharge",
    cost: 1,
    condition: (s) =>
      ALL_ZONES.some((z) => !isZoneModified(z, s)),
    apply: (s) => {
      const zones = ALL_ZONES.filter((z) => !isZoneModified(z, s));
      const zone = zones[Math.floor(Math.random() * zones.length)];
      return {
        state: {
          ...s,
          zoneExtraCosts: {
            ...s.zoneExtraCosts,
            [zone]: { ...s.zoneExtraCosts[zone], creditCost: 1, label: "M1" },
          },
        },
        desc: `All ${zone.toUpperCase()} slots now require 1 extra Credit to use this period.`,
      };
    },
  },

  {
    id: "faction_scrap_gate",
    title: "Material Levy",
    cost: 1,
    condition: (s) =>
      FACTION_ZONES.some((z) => !isZoneModified(z, s)),
    apply: (s) => {
      const zones = FACTION_ZONES.filter((z) => !isZoneModified(z, s));
      const zone = zones[Math.floor(Math.random() * zones.length)];
      return {
        state: {
          ...s,
          zoneExtraCosts: {
            ...s.zoneExtraCosts,
            [zone]: { ...s.zoneExtraCosts[zone], scrapCost: 1, label: "S1" },
          },
        },
        desc: `All ${zone.toUpperCase()} faction slots now require 1 extra Scrap to use this period.`,
      };
    },
  },

  {
    id: "unintended_consequences",
    title: "Unintended Consequences",
    cost: 1,
    apply: (s) => {
      const faction = FACTION_KEYS[Math.floor(Math.random() * FACTION_KEYS.length)];
      const card = createUnintendedConsequencesCard(faction);
      return {
        state: addToDiscard(card).fn(s),
        desc: `Complications tied to ${faction.toUpperCase()} sphere are brewing. Card added to discard.`,
      };
    },
  },

  {
    id: "lock_random_slot",
    title: "Access Restricted",
    cost: 2,
    condition: (s) =>
      ALL_ZONES.some((z) => {
        if (isZoneModified(z, s)) return false;
        const zone = ZONES.find((x) => x.id === z);
        if (!zone) return false;
        return zone.slots.some((sl, i) => !s.lockedSlots[`${z}:${i}`] && !sl.gate);
      }),
    apply: (s) => {
      const candidates: string[] = [];
      for (const z of ALL_ZONES) {
        if (isZoneModified(z, s)) continue;
        const zone = ZONES.find((x) => x.id === z);
        if (!zone) continue;
        zone.slots.forEach((sl, i) => {
          const key = `${z}:${i}`;
          if (!s.lockedSlots[key] && !sl.gate) candidates.push(key);
        });
      }
      const sk = candidates[Math.floor(Math.random() * candidates.length)];
      const [zoneId] = sk.split(":");
      return {
        state: { ...s, lockedSlots: { ...s.lockedSlots, [sk]: "Restricted" } },
        desc: `A ${zoneId.toUpperCase()} slot has been restricted until next sync.`,
      };
    },
  },

  {
    id: "lock_zone",
    title: "Zone Shutdown",
    cost: 3,
    condition: (s) =>
      ALL_ZONES.some((z) => !isZoneModified(z, s)),
    apply: (s) => {
      const eligible = ALL_ZONES.filter((z) => !isZoneModified(z, s));
      const zoneId = eligible[Math.floor(Math.random() * eligible.length)];
      const zone = ZONES.find((x) => x.id === zoneId);
      if (!zone) return { state: s, desc: "" };
      const newLocked = { ...s.lockedSlots };
      zone.slots.forEach((_, i) => {
        newLocked[`${zoneId}:${i}`] = "Zone Shutdown";
      });
      return {
        state: { ...s, lockedSlots: newLocked },
        desc: `All ${zoneId.toUpperCase()} zone slots have been shut down until next sync.`,
      };
    },
  },

  // ── Positive events (-cost = good) ────────────────────────────────────
  {
    id: "gate_removal",
    title: "Bureaucratic Oversight",
    cost: -1,
    condition: (s) =>
      REMOVABLE_GATE_SLOTS.some((sk) => !s.freedSlotCosts[sk]),
    apply: (s) => {
      const eligible = REMOVABLE_GATE_SLOTS.filter((sk) => !s.freedSlotCosts[sk]);
      const sk = eligible[Math.floor(Math.random() * eligible.length)];
      const [zoneId, idxStr] = sk.split(":");
      return {
        state: { ...s, freedSlotCosts: { ...s.freedSlotCosts, [sk]: true } },
        desc: `Resource cost waived on ${zoneId.toUpperCase()} slot ${parseInt(idxStr) + 1} for this period.`,
      };
    },
  },

  {
    id: "interesting_visitor",
    title: "Interesting Visitor",
    cost: -1,
    apply: (s) => {
      const card = createInterestingVisitorCard();
      return {
        state: addToDiscard(card).fn(s),
        desc: "A visitor arrived with unusual contacts. Card added to your discard.",
      };
    },
  },
];

// ── Selection algorithm ────────────────────────────────────────────────────

export function selectSyncEvents(s: GameState): {
  events: AppliedSyncEvent[];
  state: GameState;
  debug: { roll: number; budget: number; totalCost: number; maxEvents: number };
} {
  // Tutorial: skip event draws on the closing tutorial sync so the
  // walkthrough isn't disrupted by random locks/surcharges.
  if (s.tutStep < 99) {
    return {
      events: [],
      state: s,
      debug: { roll: 0, budget: 0, totalCost: 0, maxEvents: 0 },
    };
  }
  const roll =
    SURVIVAL_CONFIG.eventBudgetRollMin +
    Math.floor(
      Math.random() *
        (SURVIVAL_CONFIG.eventBudgetRollMax - SURVIVAL_CONFIG.eventBudgetRollMin + 1),
    );
  const initialBudget = s.syncBudgetBase + roll;
  let budget = initialBudget;
  const maxEvts = s.syncMaxEvents;
  const selected: AppliedSyncEvent[] = [];
  let current = s;

  for (let i = 0; i < maxEvts; i++) {
    const eligible = SYNC_EVENT_POOL.filter(
      (e) =>
        e.cost <= budget &&
        !selected.find((x) => x.id === e.id) &&
        (!e.condition || e.condition(current)),
    );
    if (!eligible.length) break;
    const totalWeight = eligible.reduce((sum, e) => sum + Math.max(e.cost, 0.5), 0);
    let weightRoll = Math.random() * totalWeight;
    let e = eligible[eligible.length - 1];
    for (const candidate of eligible) {
      weightRoll -= Math.max(candidate.cost, 0.5);
      if (weightRoll <= 0) { e = candidate; break; }
    }
    const { state: newState, desc } = e.apply(current);
    current = newState;
    selected.push({ id: e.id, title: e.title, desc, cost: e.cost });
    budget -= e.cost;
  }

  const totalCost = selected.reduce((sum, e) => sum + e.cost, 0);
  return {
    events: selected,
    state: current,
    debug: { roll, budget: initialBudget, totalCost, maxEvents: maxEvts },
  };
}
