/**
 * Subscribes to `state.tutStep`, looks up the corresponding entry in
 * `STEP_BANNERS`, and pushes it into `ui-store.tutHighlight`. Knot-driven
 * steps (no entry in the map) clear the highlight so the narrative panel
 * takes over uncontested.
 *
 * Step advancement happens elsewhere:
 *   - knot-driven steps advance via `advance_tut(n)` host effect in
 *     [../narrative/effects.ts](../narrative/effects.ts);
 *   - action-driven steps advance via `advanceTutorialOnDispatch` /
 *     phase transitions in [../lib/game-logic.ts](../lib/game-logic.ts);
 *   - banner-only info steps advance via the banner's "Got it" click,
 *     which sets `tutStep` to `entry.advanceTo`.
 */

import { useEffect } from "react";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { STEP_BANNERS } from "../narrative/tutorial-steps";
import { tutDebug } from "../lib/tutorial-debug";

export function useTutorial(): void {
  const tutStep = useGameStore((s) => s.state.tutStep);
  const phase = useGameStore((s) => s.state.phase);
  const used = useGameStore((s) => s.state.used);
  const energy = useGameStore((s) => s.state.energy);
  const setTutHighlight = useUIStore((s) => s.setTutHighlight);
  const narrative = useUIStore((s) => s.narrative);
  const apply = useGameStore((s) => s.apply);

  // Trace state-driven advance triggers.
  useEffect(() => {
    tutDebug("useTutorial.tick", { tutStep, phase, used, energy });
  }, [tutStep, phase, used, energy]);

  // Step 11 trigger: when the player runs out of energy during cycle 0
  // tutorial dispatch, snap from step 10 (Chen optional dismissed) to 11.
  useEffect(() => {
    if (tutStep === 10 && phase === "dispatch" && used >= energy) {
      tutDebug("useTutorial.advance.10->11");
      apply((s) => (s.tutStep === 10 ? { ...s, tutStep: 11 } : s));
    }
  }, [tutStep, phase, used, energy, apply]);

  // Step 13 trigger: when log phase finishes (we transition to spending).
  useEffect(() => {
    if (tutStep === 12 && phase === "spending") {
      tutDebug("useTutorial.advance.12->13");
      apply((s) => (s.tutStep === 12 ? { ...s, tutStep: 13 } : s));
    }
  }, [tutStep, phase, apply]);

  // Push the banner for the current tutStep, or clear if knot-driven.
  useEffect(() => {
    // Don't show a banner while a narrative panel is open — they fight
    // for attention and can land on the same screen region.
    if (narrative) {
      tutDebug("useTutorial.banner.suppressed.narrative");
      setTutHighlight(null);
      return;
    }
    if (tutStep >= 99) {
      setTutHighlight(null);
      return;
    }
    const entry = STEP_BANNERS[tutStep];
    tutDebug("useTutorial.banner.set", {
      tutStep,
      hasEntry: !!entry,
      targetId: entry?.targetId,
    });
    setTutHighlight(entry ?? null);
  }, [tutStep, narrative, setTutHighlight]);
}
