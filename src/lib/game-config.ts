/**
 * Global game configuration constants.
 * Tunable parameters for balance and testing.
 */

// ── Influence System ───────────────────────────────────────────────────────
export const INFLUENCE_CAP = 20;

// ── Gated Slot Requirements ────────────────────────────────────────────────
export const GATED_SLOT_REQUIREMENTS = {
  corpInf: 5,
  localInf: 5,
  explorerInf: 5,
};

// ── Player Resources ───────────────────────────────────────────────────────
export const STARTING_RESOURCES = {
  story: { scrap: 1, parts: 0, tech: 0, credits: 0 },
  survival: { scrap: 0, parts: 0, tech: 0, credits: 0 },
};

export const HAND_SIZE = 5;
export const ACTIONS_PER_CYCLE = 3;
export const RESERVE_MAX = 2;

// ── Dock Jobs ──────────────────────────────────────────────────────────────
export const DOCK_STARTING_TARGET = 2;
export const SURVIVAL_JOB_BUDGET_START = 2;
export const SURVIVAL_JOB_BUDGET_PER_SYNC = 2;

// ── Overhead Budget ────────────────────────────────────────────────────────
export const DECK_OVERHEAD_BUDGET = 16; // REQ/sync budget before penalty risk

// ── Sync Audit ─────────────────────────────────────────────────────────────
export const SYNC_CYCLE_INTERVAL = 5;  // every N cycles

// ── Glyph Codes ───────────────────────────────────────────────────────────
/**
 * Glyph action keys for use in card effects.
 * Keep synchronized with types.ts ActionKey type.
 */
export const GLYPH_CODES = {
  DRAW: "D" as const,
  BURN: "X" as const,
  CYCLE: "W" as const,
  ACTION: "A" as const,
  PROGRESS: "V" as const,
  ZONE: "Z" as const,
};
