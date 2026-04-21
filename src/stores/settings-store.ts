/**
 * Per-session settings: font family/size, palette, narrative panel animation,
 * per-zone accent colors. Palette flows through the store as a resolved
 * `ColorPalette` — components subscribe via `usePalette()` and re-render
 * when the user switches presets or picks a custom color.
 */

import { create } from "zustand";
import {
  PRESETS,
  getResourceColors,
  resolvePalette,
} from "../lib/colors";
import type {
  ColorPalette,
  HexColor,
  PaletteConfig,
  PresetName,
  ResourceColors,
} from "../lib/colors";

export type PanelAnim = "slide" | "faderise" | "curtain";

/** Starting accent color for each zone. Users can edit these via the picker. */
export const DEFAULT_ZONE_COLORS: Record<string, HexColor> = {
  corp: "#d7ac61",
  local: "#47d5a6",
  explore: "#a86dd9",
  market: "#e8944a",
  connect: "#a86dd9",
  shop: "#8ba85c",
  docks: "#d45b5b",
};

const DEFAULT_CONFIG: PaletteConfig = { type: "preset", name: "default" };

interface SettingsStore {
  fontFamily: string;
  fontSize: number;
  paletteConfig: PaletteConfig;
  palette: ColorPalette;
  panelAnim: PanelAnim;
  zoneColors: Record<string, HexColor>;
  musicVolume: number;
  musicMuted: boolean;
  musicPauseOnFocusLost: boolean;

  setFontFamily: (v: string) => void;
  setFontSize: (v: number) => void;
  setPalette: (config: PaletteConfig) => void;
  setPalettePreset: (name: PresetName) => void;
  setPaletteCustom: (
    surface: HexColor,
    accent: HexColor,
    text: HexColor,
  ) => void;
  setPanelAnim: (v: PanelAnim) => void;
  setZoneColor: (id: string, color: HexColor) => void;
  setMusicVolume: (v: number) => void;
  setMusicMuted: (v: boolean) => void;
  setMusicPauseOnFocusLost: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  fontFamily: "'Poppins', sans-serif",
  fontSize: 19,
  paletteConfig: DEFAULT_CONFIG,
  palette: PRESETS.default,
  panelAnim: "slide",
  zoneColors: { ...DEFAULT_ZONE_COLORS },
  musicVolume: 0.85,
  musicMuted: false,
  musicPauseOnFocusLost: true,

  setFontFamily: (v) => set({ fontFamily: v }),
  setFontSize: (v) => set({ fontSize: v }),
  setPalette: (config) =>
    set({ paletteConfig: config, palette: resolvePalette(config) }),
  setPalettePreset: (name) =>
    set({
      paletteConfig: { type: "preset", name },
      palette: PRESETS[name],
    }),
  setPaletteCustom: (surface, accent, text) => {
    const config: PaletteConfig = { type: "custom", surface, accent, text };
    set({ paletteConfig: config, palette: resolvePalette(config) });
  },
  setPanelAnim: (v) => set({ panelAnim: v }),
  setZoneColor: (id, color) =>
    set((s) => ({ zoneColors: { ...s.zoneColors, [id]: color } })),
  setMusicVolume: (v) => set({ musicVolume: v }),
  setMusicMuted: (v) => set({ musicMuted: v }),
  setMusicPauseOnFocusLost: (v) => set({ musicPauseOnFocusLost: v }),
}));

/** Selector: current resolved palette. */
export const usePalette = (): ColorPalette =>
  useSettingsStore((s) => s.palette);

/** Selector: resource-letter colors derived from the current palette. */
export const useResourceColors = (): ResourceColors =>
  getResourceColors(useSettingsStore((s) => s.palette));
