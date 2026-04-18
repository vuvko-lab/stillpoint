/**
 * Per-session settings: font family/size, palette, narrative panel animation,
 * per-zone accent colors. `setPalette` calls `applyPalette` so the shared
 * `C`/`RC` color singletons in [../lib/colors.ts](../lib/colors.ts) are
 * mutated in place before the re-render paints.
 */

import { create } from "zustand";
import {
  DEFAULT_ACCENT,
  DEFAULT_SURFACE,
  DEFAULT_TEXT,
  applyPalette,
} from "../lib/colors";
import type { BasePalette, HexColor } from "../lib/colors";

export type PanelAnim = "slide" | "faderise" | "curtain";

/** Starting accent color for each zone. Users can edit these via the picker. */
export const DEFAULT_ZONE_COLORS: Record<string, HexColor> = {
  corp: "#d7ac61",
  local: "#47d5a6",
  explore: "#4077d1",
  market: "#e8944a",
  connect: "#a86dd9",
  shop: "#8ba85c",
  docks: "#d45b5b",
};

interface SettingsStore {
  fontFamily: string;
  fontSize: number;
  palette: BasePalette;
  panelAnim: PanelAnim;
  zoneColors: Record<string, HexColor>;

  setFontFamily: (v: string) => void;
  setFontSize: (v: number) => void;
  setPalette: (p: BasePalette) => void;
  setPanelAnim: (v: PanelAnim) => void;
  setZoneColor: (id: string, color: HexColor) => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  fontFamily: "'Poppins', sans-serif",
  fontSize: 19,
  palette: {
    surface: DEFAULT_SURFACE,
    accent: DEFAULT_ACCENT,
    text: DEFAULT_TEXT,
  },
  panelAnim: "slide",
  zoneColors: { ...DEFAULT_ZONE_COLORS },

  setFontFamily: (v) => set({ fontFamily: v }),
  setFontSize: (v) => set({ fontSize: v }),
  setPalette: (p) => {
    applyPalette(p);
    set({ palette: p });
  },
  setPanelAnim: (v) => set({ panelAnim: v }),
  setZoneColor: (id, color) =>
    set((s) => ({ zoneColors: { ...s.zoneColors, [id]: color } })),
}));
