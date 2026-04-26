/**
 * App-level flow callbacks: start a fresh story/survival game, continue
 * from a localStorage save, full-restart back to the menu, and the
 * in-game Restart action. Each callback coordinates the three resets
 * the orchestrator needs — game store, UI store, narrative seen-set —
 * so `GamePage` can consume one bag of handlers instead of wiring them
 * individually.
 */

import { useCallback } from "react";
import type { GameMode } from "../lib/types";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { useNarrative } from "./useNarrative";

export interface AppFlow {
  doRestart: () => void;
  doFullRestart: () => void;
  startStory: () => void;
  startSurvival: () => void;
  continueStory: () => void;
  continueSurvival: () => void;
}

export function useAppFlow(): AppFlow {
  const resetGame = useGameStore((x) => x.reset);
  const loadFromSave = useGameStore((x) => x.loadFromSave);
  const currentMode = useGameStore((x) => x.state.mode);

  const resetUI = useUIStore((x) => x.resetUI);
  const setScreen = useUIStore((x) => x.setScreen);
  const setShowMenu = useUIStore((x) => x.setShowMenu);

  const { resetSeen: resetNarrativeSeen } = useNarrative();

  const doRestart = useCallback(() => {
    resetGame(currentMode);
    resetUI();
    resetNarrativeSeen();
  }, [resetGame, resetUI, resetNarrativeSeen, currentMode]);

  const start = useCallback(
    (mode: GameMode) => {
      // Wipe any stale autosave for this mode so a fresh "New Game"
      // can never inherit a half-corrupted state (e.g. one written by
      // an older build of the tutorial flow).
      import("../lib/save-load").then(({ clearSave }) => clearSave(mode));
      resetGame(mode);
      resetUI();
      resetNarrativeSeen();
      setScreen("game");
      setShowMenu(false);
    },
    [resetGame, resetUI, resetNarrativeSeen, setScreen, setShowMenu],
  );

  const startStory = useCallback(() => start("story"), [start]);
  const startSurvival = useCallback(() => start("survival"), [start]);

  const doFullRestart = useCallback(() => {
    // "Reset Tutorial" button: wipe story save (and survival, for parity)
    // so the menu re-renders without a stale Continue button.
    import("../lib/save-load").then(({ clearSave }) => {
      clearSave("story");
      clearSave("survival");
    });
    resetGame("story");
    resetUI();
    resetNarrativeSeen();
    setScreen("menu");
  }, [resetGame, resetUI, resetNarrativeSeen, setScreen]);

  const makeContinue = useCallback(
    (mode: GameMode) => () => {
      import("../lib/save-load").then(({ loadGame }) => {
        const saved = loadGame(mode);
        if (!saved) return;
        loadFromSave(saved);
        resetUI();
        setScreen("game");
        setShowMenu(false);
      });
    },
    [loadFromSave, resetUI, setScreen, setShowMenu],
  );

  const continueStory = useCallback(() => makeContinue("story")(), [makeContinue]);
  const continueSurvival = useCallback(() => makeContinue("survival")(), [makeContinue]);

  return {
    doRestart,
    doFullRestart,
    startStory,
    startSurvival,
    continueStory,
    continueSurvival,
  };
}
