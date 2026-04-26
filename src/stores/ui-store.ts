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
export type CardAnim = "" | "deal" | "dispatch" | "log" | "discard";

/**
 * Scripted tutorial spotlight.
 *
 * `targetId` matches a `data-tutorial-id` attribute on a DOM node — the
 * banner reads its bounding rect and renders a 4-rect dim cutout with
 * an adjacent caption pill. Optional `cardId` / `zoneId` / `slotIdx`
 * additionally arm the existing card-pulse glow + slot-glow so the
 * spotlight reads visually even when the player can scroll the panel
 * the target lives in.
 *
 * `requireClick`: when set, the banner advances `tutStep` only after
 * the user clicks the spotlight or its "Got it" button. When unset,
 * the step is expected to advance via game state (e.g. dispatch, log).
 */
export interface TutHighlight {
  targetId: string;
  text: string;
  cardId?: string;
  zoneId?: string;
  slotIdx?: number;
  /**
   * When `cardId` is set and the player has selected that card, the
   * spotlight retargets to this DOM id (typically a `slot-<zone>-<idx>`).
   * Lets two-step "pick card → click slot" prompts route the focus
   * automatically without authoring two separate tutSteps.
   *
   * Pass multiple ids when several slots are valid targets — the banner
   * renders an animated glow on each rather than a single dim cutout.
   */
  slotTargetId?: string | string[];
  requireClick?: boolean;
  /** Optional follow-up tutStep value when the banner advances itself. */
  advanceTo?: number;
}

interface UIStore {
  pileView: string | null;
  cardAnim: CardAnim;
  newCardIds: string[];
  discardingCardId: string | null;
  dispatchId: string | null;
  narrative: Narrative | null;
  tutHighlight: TutHighlight | null;
  boardView: BoardView;
  showConfig: boolean;
  screen: "loading" | "menu" | "game";
  showMenu: boolean;
  showCredits: boolean;
  showAbout: boolean;
  showMarket: boolean;

  setPileView: (v: string | null) => void;
  setCardAnim: (v: CardAnim) => void;
  setNewCardIds: (v: string[]) => void;
  setDiscardingCardId: (v: string | null) => void;
  setDispatchId: (v: string | null) => void;
  setNarrative: (v: Narrative | null) => void;
  setTutHighlight: (v: TutHighlight | null) => void;
  setBoardView: (v: BoardView) => void;
  setShowConfig: (v: boolean) => void;
  setScreen: (v: "loading" | "menu" | "game") => void;
  setShowMenu: (v: boolean) => void;
  setShowCredits: (v: boolean) => void;
  setShowAbout: (v: boolean) => void;
  setShowMarket: (v: boolean) => void;
  /** Reset transient UI back to initial values (used on full restart). */
  resetUI: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  pileView: null,
  cardAnim: "",
  newCardIds: [],
  discardingCardId: null,
  dispatchId: null,
  narrative: null,
  tutHighlight: null,
  boardView: "map",
  showConfig: false,
  screen: "loading",
  showMenu: false,
  showCredits: false,
  showAbout: false,
  showMarket: false,

  setPileView: (v) => set({ pileView: v }),
  setCardAnim: (v) => set({ cardAnim: v }),
  setNewCardIds: (v) => set({ newCardIds: v }),
  setDiscardingCardId: (v) => set({ discardingCardId: v }),
  setDispatchId: (v) => set({ dispatchId: v }),
  setNarrative: (v) => set({ narrative: v }),
  setTutHighlight: (v) => set({ tutHighlight: v }),
  setBoardView: (v) => set({ boardView: v }),
  setShowConfig: (v) => set({ showConfig: v }),
  setScreen: (v) => set({ screen: v }),
  setShowMenu: (v) => set({ showMenu: v }),
  setShowCredits: (v) => set({ showCredits: v }),
  setShowAbout: (v) => set({ showAbout: v }),
  setShowMarket: (v) => set({ showMarket: v }),
  resetUI: () =>
    set({
      pileView: null,
      cardAnim: "",
      newCardIds: [],
      discardingCardId: null,
      dispatchId: null,
      narrative: null,
      tutHighlight: null,
      showConfig: false,
      showMenu: false,
      showCredits: false,
      showAbout: false,
    }),
}));
