/**
 * Host-registered UI-side functions that a Loreline choice body can call —
 * tutorial spotlights, animations, etc. Kept separate from `effects.ts` so
 * the game-state and UI-store dependencies stay decoupled.
 */

import type { TutHighlight } from "../stores/ui-store";

export interface NarrativeUIApi {
  setTutHighlight: (v: TutHighlight | null) => void;
}

type LorelineFn = (...args: unknown[]) => void;

export function buildNarrativeUiEffects(
  ui: NarrativeUIApi,
): Record<string, LorelineFn> {
  return {
    arm_voss_spotlight: () => {
      setTimeout(
        () =>
          ui.setTutHighlight({
            cardId: "voss",
            zoneId: "shop",
            slotIdx: 0,
            text: "Select Voss from your hand, then click the Workshop slot to dispatch him.",
          }),
        400,
      );
    },
  };
}
