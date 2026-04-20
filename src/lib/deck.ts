/**
 * Hand / deck primitives shared by the effect atoms in [./effects.ts](./effects.ts)
 * and the phase transitions in [./game-logic.ts](./game-logic.ts). Kept in its
 * own module so `effects.ts` doesn't pull in `game-logic.ts` — which would
 * complete a cycle through `jobs.ts` during module initialization.
 */

import type { GameState } from "./types";

function pickIndex(n: number): number {
  return Math.floor(Math.random() * n);
}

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

/**
 * Cycle a random hand card into the discard and draw 1 replacement.
 * If the hand is empty, just draws 1.
 */
export function cycleHand(state: GameState): GameState {
  if (!state.hand.length) return drawN(state, 1);
  const i = pickIndex(state.hand.length);
  const discarded = state.hand[i];
  return drawN(
    {
      ...state,
      hand: state.hand.filter((_, j) => j !== i),
      discard: [...state.discard, discarded],
    },
    1,
  );
}

/**
 * Permanently remove `n` random hand cards (no discard, no draw).
 */
export function burnCards(state: GameState, n = 1): GameState {
  let t: GameState = { ...state, hand: [...state.hand] };
  for (let i = 0; i < n && t.hand.length; i++) {
    const idx = pickIndex(t.hand.length);
    t = { ...t, hand: t.hand.filter((_, j) => j !== idx) };
  }
  return t;
}

/**
 * Remove a market card by index and draw a replacement from marketDeck.
 * Returns a new state with the market refreshed.
 */
export function cycleMarketCard(
  state: GameState,
  marketIndex: number,
): GameState {
  const newMarket = state.market.filter((_, i) => i !== marketIndex);
  const newMarketDeck = [...state.marketDeck];
  let replacement: any = null;

  if (newMarketDeck.length > 0) {
    replacement = newMarketDeck.pop();
  }

  return {
    ...state,
    market: replacement ? [...newMarket, replacement] : newMarket,
    marketDeck: newMarketDeck,
  };
}
