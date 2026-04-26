/**
 * Host-registered functions that a Loreline choice body can call to mutate
 * game state. The builder captures the game store's `apply` in a closure so
 * each entry lines up 1:1 with the `function <name>()` declarations at the
 * top of [./story.lor](./story.lor).
 */

import type { StateFn } from "../lib/types";
import { tutDebug } from "../lib/tutorial-debug";

type ApplyFn = (fn: StateFn) => void;
type LorelineFn = (...args: unknown[]) => void;

export function buildNarrativeEffects(
  apply: ApplyFn,
): Record<string, LorelineFn> {
  return {
    /**
     * Set tutorial step to the given value. Loreline passes literals as
     * `unknown`; coerce to number defensively.
     */
    advance_tut: (...args: unknown[]) => {
      const n = Number(args[0]);
      tutDebug("advance_tut.call", { rawArg: args[0], n });
      if (!Number.isFinite(n)) return;
      apply((s) => {
        const next: typeof s = { ...s, tutStep: n };
        tutDebug("advance_tut.apply", {
          fromTutStep: s.tutStep,
          toTutStep: n,
          phase: s.phase,
          cycle: s.cycle,
          handLen: s.hand.length,
        });
        // Step 0→1: tutorial intro email accepted. Leave the prep phase
        // and draw the first hand. Done unconditionally so the player
        // never softlocks on phase==="tutorial" if the trigger fires
        // out of order (e.g. continuing from a save written mid-beat).
        if (n === 1) {
          if (s.phase === "tutorial") {
            next.phase = "draw";
            next.cycle = 0;
            next.log = [...s.log, "◆ Tutorial: Cycle 0 — Preparation"];
          }
        }
        if (n === 99) {
          next.log = [...s.log, "◆ Tutorial complete."];
        }
        return next;
      });
    },
  };
}
