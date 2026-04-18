/**
 * UI-side narrative effect handlers, keyed by the `# ui: <name>` tag on
 * Ink choices. Unlike [./effects.ts](./effects.ts), these mutate the UI
 * store (animations, highlights) rather than game state.
 *
 * The handlers receive just the subset of UI-store actions they need —
 * keeps this module from depending on the full Zustand store shape.
 */

import type { TutHighlight } from "../stores/ui-store";

export interface NarrativeUIApi {
  setTutHighlight: (v: TutHighlight | null) => void;
}

type UIEffect = (ui: NarrativeUIApi) => void;

export const narrativeUiEffects: Record<string, UIEffect> = {
  arm_voss_spotlight: (ui) => {
    setTimeout(
      () =>
        ui.setTutHighlight({
          cardId: "voss",
          zoneId: "shop",
          slotIdx: 0,
          text:
            "Select Voss from your hand, then click the Workshop slot to dispatch him.",
        }),
      400,
    );
  },
};
