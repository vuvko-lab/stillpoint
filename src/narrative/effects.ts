/**
 * State-mutating narrative effect handlers, keyed by the `# effect: <name>`
 * tag that appears on Ink choices. See [./story.ink](./story.ink).
 *
 * Handlers are pure `StateFn`s — the narrative runtime calls `setS(fn)`
 * with each one in tag order.
 */

import type { StateFn } from "../lib/types";

export const narrativeEffects: Record<string, StateFn> = {
  tut_intro_accept: (s) => ({
    ...s,
    tutStep: 1,
    phase: "draw",
    cycle: 0,
    log: [...s.log, "◆ Tutorial: Cycle 0 — Preparation"],
  }),

  tut_dispatch_select_voss: (s) => ({
    ...s,
    tutStep: 2,
    log: [...s.log, "◆ Select Voss, then click the Workshop slot."],
  }),

  tut_voss_done_continue: (s) => ({ ...s, tutStep: 4 }),

  tut_sync_complete: (s) => ({
    ...s,
    tutStep: 99,
    log: [...s.log, "◆ Tutorial complete. Full station access unlocked."],
  }),
};
