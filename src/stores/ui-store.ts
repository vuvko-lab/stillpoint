/**
 * Ephemeral UI state: pile overlays, animation flags, active narrative,
 * tutorial highlight, board view toggle, config modal visibility.
 *
 * Nothing persists across reloads — save/load (Phase 3+) only serializes
 * the game store.
 */

import { create } from "zustand";
import type { Narrative } from "../lib/types";

export type BoardView = "map" | "list";
export type CardAnim = "" | "deal" | "dispatch" | "log";

/**
 * Scripted tutorial spotlight. `cardId` restricts which hand card may be
 * selected; `zoneId`/`slotIdx` restrict which slot accepts the dispatch;
 * `text` is shown in the tutorial banner.
 */
export interface TutHighlight {
  cardId?: string;
  zoneId: string;
  slotIdx: number;
  text: string;
}

interface UIStore {
  pileView: string | null;
  cardAnim: CardAnim;
  dispatchId: string | null;
  narrative: Narrative | null;
  tutHighlight: TutHighlight | null;
  boardView: BoardView;
  showConfig: boolean;

  setPileView: (v: string | null) => void;
  setCardAnim: (v: CardAnim) => void;
  setDispatchId: (v: string | null) => void;
  setNarrative: (v: Narrative | null) => void;
  setTutHighlight: (v: TutHighlight | null) => void;
  setBoardView: (v: BoardView) => void;
  setShowConfig: (v: boolean) => void;
  /** Reset transient UI back to initial values (used on full restart). */
  resetUI: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  pileView: null,
  cardAnim: "",
  dispatchId: null,
  narrative: null,
  tutHighlight: null,
  boardView: "map",
  showConfig: false,

  setPileView: (v) => set({ pileView: v }),
  setCardAnim: (v) => set({ cardAnim: v }),
  setDispatchId: (v) => set({ dispatchId: v }),
  setNarrative: (v) => set({ narrative: v }),
  setTutHighlight: (v) => set({ tutHighlight: v }),
  setBoardView: (v) => set({ boardView: v }),
  setShowConfig: (v) => set({ showConfig: v }),
  resetUI: () =>
    set({
      pileView: null,
      cardAnim: "",
      dispatchId: null,
      narrative: null,
      tutHighlight: null,
      showConfig: false,
    }),
}));
