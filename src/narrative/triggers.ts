/**
 * Trigger scan for Loreline beats — pairs a state predicate with the beat
 * name to jump to when it fires. The [useNarrative hook](../hooks/useNarrative.ts)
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
  // Tutorial — knot-driven beats. tutStep advances inside the knot via
  // `advance_tut(n)`, so each predicate only needs to match the entry
  // condition.
  {
    knot: "tut_email_welcome",
    trigger: (s) => s.tutStep === 0 && s.phase === "tutorial",
  },
  {
    knot: "tut_chen_voss_greet",
    trigger: (s) => s.tutStep === 2 && s.phase === "dispatch",
  },
  {
    knot: "tut_chen_voss_planning",
    trigger: (s) => s.tutStep === 6 && s.phase === "dispatch",
  },
  {
    knot: "tut_email_targets",
    trigger: (s) => s.tutStep === 16 && s.phase === "sync",
  },
  {
    knot: "tut_voss_post_sync",
    trigger: (s) => s.tutStep === 18 && s.phase === "draw",
  },
  // Post-tutorial sync flavor.
  {
    knot: "sync1_pass",
    trigger: (s) =>
      s.mode === "story" &&
      s.tutStep >= 99 &&
      s.cycle === 11 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes === 0,
  },
  {
    knot: "sync1_fail",
    trigger: (s) =>
      s.mode === "story" &&
      s.tutStep >= 99 &&
      s.cycle === 11 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes > 0,
  },
];
