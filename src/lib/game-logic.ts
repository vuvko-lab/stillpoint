/**
 * Pure game-state transitions. Seeded with `drawN` here because the
 * slot `fx` functions defined in [game-data.ts](./game-data.ts)
 * reference it. Phase 2 step 3 extracts the remaining transitions
 * (`initState`, `drawPhase`, `placeCard`, `logPhase`, `endCycle`,
 * `buyCard`, `calcOH`) from [../App.jsx](../App.jsx) into this module.
 */

import type { GameState } from "./types";

/**
 * Draw `n` cards from `state.deck` into `state.hand`, reshuffling the
 * discard (minus crew) when the deck runs dry. Returns a new state.
 */
export function drawN(state: GameState, n = 1): GameState {
  const t: GameState = {
    ...state,
    deck: [...state.deck],
    hand: [...state.hand],
    discard: [...state.discard],
  };
  for (let i = 0; i < n; i++) {
    if (!t.deck.length) {
      t.deck = t.discard
        .filter((c) => c.type !== "CREW")
        .sort(() => Math.random() - 0.5);
      t.discard = t.discard.filter((c) => c.type === "CREW");
    }
    const drawn = t.deck.pop();
    if (drawn) t.hand.push(drawn);
  }
  return t;
}
