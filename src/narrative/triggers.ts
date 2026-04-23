/**
 * Trigger scan for Ink knots — pairs a state predicate with the knot name
 * to jump to when it fires. The [useNarrative hook](../hooks/useNarrative.ts)
 * walks this list in order after every state change; the first unseen knot
 * whose predicate matches wins.
 */

import type { StatePredicate } from "../lib/types";

export interface NarrativeTrigger {
  knot: string;
  trigger: StatePredicate;
}

export const NARRATIVE_TRIGGERS: NarrativeTrigger[] = [
  {
    knot: "survival_intro",
    trigger: (s) => s.mode === "survival" && s.cycle === 1 && s.phase === "dispatch" && s.used === 0,
  },
  {
    knot: "tut_intro",
    trigger: (s) => s.tutStep === 0 && s.phase === "tutorial",
  },
  {
    knot: "tut_dispatch",
    trigger: (s) => s.tutStep === 1 && s.phase === "dispatch" && s.used === 0,
  },
  {
    knot: "tut_voss_done",
    trigger: (s) => s.tutStep === 3 && s.phase === "dispatch",
  },
  {
    knot: "tut_sync",
    trigger: (s) =>
      s.tutStep === 4 &&
      s.cycle === 1 &&
      s.phase === "dispatch" &&
      s.used === 0,
  },
  {
    knot: "sync1_pass",
    trigger: (s) =>
      s.mode === "story" &&
      s.tutStep >= 99 &&
      s.cycle === 6 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes === 0,
  },
  {
    knot: "sync1_fail",
    trigger: (s) =>
      s.mode === "story" &&
      s.tutStep >= 99 &&
      s.cycle === 6 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes > 0,
  },
];
