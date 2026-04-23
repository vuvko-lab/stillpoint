/**
 * Zustand store wrapping the pure game state. The prototype used a single
 * `useState(initState)`; this store replaces that. All transitions live
 * in [../lib/game-logic.ts](../lib/game-logic.ts) and are applied via
 * `apply(fn)` — the same shape callsites already use with `setS(p => ...)`.
 *
 * Named actions will land in a composition hook in Phase 2 step 6; keeping
 * `apply` as the escape hatch for now avoids churn during the atomic
 * decomposition.
 */

import { create } from "zustand";
import { initState } from "../lib/game-logic";
import type { GameState, StateFn } from "../lib/types";

interface GameStore {
  state: GameState;
  resetVersion: number;
  /** Apply a pure state transition. Mirrors `setState(fn)`. */
  apply: (fn: StateFn) => void;
  /** Replace state with a fresh `initState()`. */
  reset: (mode?: "story" | "survival") => void;
  /** Replace state with a previously saved game. */
  loadFromSave: (saved: GameState) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  state: initState(),
  resetVersion: 0,
  apply: (fn) => set((store) => ({ state: fn(store.state) })),
  reset: (mode: "story" | "survival" = "story") =>
    set((store) => ({ state: initState(mode), resetVersion: store.resetVersion + 1 })),
  loadFromSave: (saved: GameState) =>
    set((store) => ({ state: saved, resetVersion: store.resetVersion + 1 })),
}));
