/**
 * Owns the narrative state machine: a fire-once trigger scan that posts
 * the first matching entry to the UI store, and the choice handler that
 * applies the chosen effect, closes the panel, and (for `tut_dispatch`)
 * arms the Voss → Workshop tutorial highlight on a short delay.
 *
 * `resetSeen` is exposed so the page's restart flow can wipe the
 * fire-once set alongside resetting the game and UI stores.
 */

import { useCallback, useEffect, useRef } from "react";
import { NARRATIVES } from "../lib/game-data";
import type { Narrative, NarrativeChoice, StateFn } from "../lib/types";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";

export interface NarrativeActions {
  onChoice: (narrative: Narrative, choice: NarrativeChoice, idx: number) => void;
  resetSeen: () => void;
}

export function useNarrative(): NarrativeActions {
  const state = useGameStore((x) => x.state);
  const setS = useGameStore((x) => x.apply);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);

  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (narrative) return;
    for (const n of NARRATIVES) {
      if (!seenRef.current.has(n.id) && n.trigger(state)) {
        setNarrative(n);
        seenRef.current.add(n.id);
        break;
      }
    }
  }, [state, narrative, setNarrative]);

  const onChoice = useCallback(
    (narr: Narrative, choice: NarrativeChoice, _idx: number) => {
      if (choice.effect) {
        const fn: StateFn = choice.effect;
        setS((p) => fn(p));
      }
      setNarrative(null);
      if (narr.id === "tut_dispatch") {
        setTimeout(
          () =>
            setTutHighlight({
              cardId: "voss",
              zoneId: "shop",
              slotIdx: 0,
              text:
                "Select Voss from your hand, then click the Workshop slot to dispatch him.",
            }),
          400,
        );
      }
    },
    [setS, setNarrative, setTutHighlight],
  );

  const resetSeen = useCallback(() => {
    seenRef.current = new Set();
  }, []);

  return { onChoice, resetSeen };
}
