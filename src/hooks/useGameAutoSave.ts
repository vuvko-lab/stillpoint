/**
 * Persist the game at every cycle rollover, and emit a `game_over`
 * analytics event exactly once per end condition. Both were previously
 * inline effects in `GamePage`; pulling them out keeps the page a
 * composition layer and keeps `react-hooks/exhaustive-deps` suppressions
 * isolated to this file.
 */

import { useEffect, useRef } from "react";
import { saveGame } from "../lib/save-load";
import { track } from "../lib/analytics";
import type { GameState } from "../lib/types";

export function useGameAutoSave(s: GameState, gameOver: boolean): void {
  const prevCycleRef = useRef(s.cycle);
  useEffect(() => {
    if (s.cycle > 0 && s.cycle !== prevCycleRef.current && !gameOver) {
      prevCycleRef.current = s.cycle;
      saveGame(s);
    }
  }, [s.cycle]); // eslint-disable-line react-hooks/exhaustive-deps

  const gameOverTrackedRef = useRef(false);
  useEffect(() => {
    if (gameOver && !gameOverTrackedRef.current) {
      gameOverTrackedRef.current = true;
      track({
        kind: "game_over",
        mode: s.mode,
        cycles: s.cycle,
        cause: s.strikes >= 3 ? "strikes" : "cycle_limit",
      });
    }
    if (!gameOver) gameOverTrackedRef.current = false;
  }, [gameOver]); // eslint-disable-line react-hooks/exhaustive-deps
}
