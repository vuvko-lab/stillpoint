/**
 * Host-registered functions that a Loreline choice body can call to mutate
 * game state. The builder captures the game store's `apply` in a closure so
 * each entry lines up 1:1 with the `function <name>()` declarations at the
 * top of [./story.lor](./story.lor).
 */

import type { StateFn } from "../lib/types";

type ApplyFn = (fn: StateFn) => void;
type LorelineFn = (...args: unknown[]) => void;

export function buildNarrativeEffects(
  apply: ApplyFn,
): Record<string, LorelineFn> {
  return {
    tut_intro_accept: () =>
      apply((s) => ({
        ...s,
        tutStep: 1,
        phase: "draw",
        cycle: 0,
        log: [...s.log, "◆ Tutorial: Cycle 0 — Preparation"],
      })),

    tut_dispatch_select_voss: () =>
      apply((s) => ({
        ...s,
        tutStep: 2,
        log: [...s.log, "◆ Select Voss, then click the Workshop slot."],
      })),

    tut_voss_done_continue: () => apply((s) => ({ ...s, tutStep: 4 })),

    tut_sync_complete: () =>
      apply((s) => ({
        ...s,
        tutStep: 99,
        log: [...s.log, "◆ Tutorial complete. Full station access unlocked."],
      })),
  };
}
