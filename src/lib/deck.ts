/**
 * Hand / deck primitives shared by the effect atoms in [./effects.ts](./effects.ts)
 * and the phase transitions in [./game-logic.ts](./game-logic.ts). Kept in its
 * own module so `effects.ts` doesn't pull in `game-logic.ts` — which would
 * complete a cycle through `jobs.ts` during module initialization.
 */

import type { ActiveJob, Card, GameState, Job } from "./types";
import { track } from "./analytics";

function stripActive(j: ActiveJob): Job {
  const { progress: _progress, ...rest } = j;
  return rest;
}

/**
 * Advance the named active job's progress by `n`. If the job hits its
 * target it is moved to `jobsDiscard`, the per-block counter ticks, and
 * the job's `rewardFn` runs. Pure: returns a new state.
 */
export function advanceActiveJob(
  s: GameState,
  jobId: string,
  n: number,
): GameState {
  const idx = s.activeJobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return s;
  const job = s.activeJobs[idx];
  const newProgress = job.progress + n;
  if (newProgress < job.target) {
    const next: ActiveJob = { ...job, progress: newProgress };
    const activeJobs = [...s.activeJobs];
    activeJobs[idx] = next;
    return { ...s, activeJobs };
  }
  let t: GameState = {
    ...s,
    activeJobs: s.activeJobs.filter((_, i) => i !== idx),
    jobsDiscard: [...s.jobsDiscard, stripActive(job)],
    jobsCompletedThisBlock: s.jobsCompletedThisBlock + 1,
    log: [...s.log, `✓ Dock job complete: ${job.name}`],
  };
  t = job.rewardFn(t);
  return t;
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
    tutorialDeckTop: [...state.tutorialDeckTop],
  };
  let i = 0;
  while (i < n) {
    // Tutorial: pull seeded ids first, in declared order. If the next
    // seeded id is present in the deck or discard, splice it out and
    // place it into the hand. Skip ids that aren't currently available.
    if (t.tutorialDeckTop.length) {
      const wantId = t.tutorialDeckTop[0];
      let idx = t.deck.findIndex((c) => c.id === wantId);
      let pile: Card[] | null = null;
      if (idx !== -1) pile = t.deck;
      else {
        idx = t.discard.findIndex((c) => c.id === wantId);
        if (idx !== -1) pile = t.discard;
      }
      if (pile) {
        const [card] = pile.splice(idx, 1);
        t.hand.push(card);
        t.tutorialDeckTop.shift();
        i++;
        continue;
      }
      // Id not currently available — drop it and fall through to a
      // normal draw for this slot.
      t.tutorialDeckTop.shift();
    }
    if (!t.deck.length) {
      t.deck = t.discard
        .filter((c) => c.type !== "CREW")
        .sort(() => Math.random() - 0.5);
      t.discard = t.discard.filter((c) => c.type === "CREW");
    }
    const drawn = t.deck.pop();
    if (drawn) t.hand.push(drawn);
    i++;
  }
  return t;
}

/** Total overhead — sum of Requisition cost across every owned card. */
export function calcOH(s: GameState): number {
  return s.collection.reduce((t, c) => t + c.rc, 0);
}

/**
 * Permanently remove a card by id from all piles and collection.
 */
export function burnFromCollection(state: GameState, cardId: string): GameState {
  return {
    ...state,
    hand: state.hand.filter((c) => c.id !== cardId),
    deck: state.deck.filter((c) => c.id !== cardId),
    discard: state.discard.filter((c) => c.id !== cardId),
    collection: state.collection.filter((c) => c.id !== cardId),
  };
}

/**
 * Remove a market card by index and draw a replacement from marketDeck.
 * Returns a new state with the market refreshed.
 */
export function cycleMarketCard(
  state: GameState,
  marketIndex: number,
): GameState {
  const removed = state.market[marketIndex];
  const newMarket = state.market.filter((_, i) => i !== marketIndex);
  const newMarketDeck = [...state.marketDeck];
  let replacement: any = null;

  if (newMarketDeck.length > 0) {
    const popped = newMarketDeck.pop();
    replacement = popped ? { ...popped } : null;
  }

  if (removed) track({ kind: "market_discarded", cycle: state.cycle, card: removed.name, cardId: removed.id });

  return {
    ...state,
    market: replacement ? [...newMarket, replacement] : newMarket,
    marketDeck: newMarketDeck,
  };
}
