/**
 * Color system: hand-picked preset palettes + HSL derivation for custom
 * user-picked colors. Consumers that need a live palette read it from the
 * settings store via `usePalette()`; [./game-data.ts](./game-data.ts) reads
 * `DEFAULT_PALETTE` at module-init time to bake card/zone identity colors
 * (those are semantic per-card, not theming, and must not shift with the
 * user's palette choice).
 *
 * The rules:
 *   - Presets are exact hex — NOT run through derivation. HSL round-tripping
 *     loses the hand-picked values (bg1, pri1, etc.).
 *   - `deriveColors` only runs for fully custom {surface, accent, text}.
 *   - Semantic colors (ok/warn/err) are constant across all palettes.
 *   - Faction colors (Corp amber, Local green, Explorer blue) are identity
 *     constants; per-zone color overrides live in the settings store.
 */

export type HexColor = string;
export type HslTuple = readonly [number, number, number];

/** Semantic colors — never themed, never derived. */
const SEMANTIC = {
  ok0: "#22946e",
  ok1: "#47d5a6",
  ok2: "#9ae8ce",
  warn0: "#a87a2a",
  warn1: "#d7ac61",
  warn2: "#ecd7b2",
  err0: "#9c2121",
  err1: "#d94a4a",
  err2: "#eb9e9e",
} as const;

export interface ColorPalette {
  bg: HexColor;
  bg1: HexColor;
  bg2: HexColor;
  bd: HexColor;
  muted: HexColor;
  dim: HexColor;
  tn0: HexColor;
  tn1: HexColor;
  tn2: HexColor;
  tn3: HexColor;
  pri: HexColor;
  pri1: HexColor;
  pri3: HexColor;
  pri5: HexColor;
  ok0: HexColor;
  ok1: HexColor;
  ok2: HexColor;
  warn0: HexColor;
  warn1: HexColor;
  warn2: HexColor;
  err0: HexColor;
  err1: HexColor;
  err2: HexColor;
  info0: HexColor;
  info1: HexColor;
  info2: HexColor;
}

/** Hand-picked presets. Every value is exact — no derivation, no HSL math. */
const PALETTE_DEFAULT: ColorPalette = {
  bg: "#030230",
  bg1: "#1d1e44",
  bg2: "#373659",
  bd: "#514f6f",
  muted: "#6c6a86",
  dim: "#88869d",
  tn0: "#111a42",
  tn1: "#2b2f55",
  tn2: "#434569",
  tn3: "#5c5d7d",
  pri: "#ade2ff",
  pri1: "#b7e5ff",
  pri3: "#caecff",
  pri5: "#dcf2ff",
  info0: "#21498a",
  info1: "#4077d1",
  info2: "#92b2e5",
  ...SEMANTIC,
};

const PALETTE_AMBER: ColorPalette = {
  bg: "#0a0f1a",
  bg1: "#1a1c28",
  bg2: "#2c2a36",
  bd: "#4a4639",
  muted: "#7a7060",
  dim: "#9e9080",
  tn0: "#0e1220",
  tn1: "#1e2030",
  tn2: "#332e3a",
  tn3: "#4a4440",
  pri: "#ff9f43",
  pri1: "#ffb060",
  pri3: "#ffc888",
  pri5: "#f5e6d3",
  info0: "#8a5a21",
  info1: "#d18a40",
  info2: "#e5b882",
  ...SEMANTIC,
};

const PALETTE_GITHUB: ColorPalette = {
  bg: "#0d1117",
  bg1: "#161b22",
  bg2: "#21262d",
  bd: "#30363d",
  muted: "#6e7681",
  dim: "#8b949e",
  tn0: "#0f1318",
  tn1: "#181d24",
  tn2: "#272c33",
  tn3: "#363b42",
  pri: "#58a6ff",
  pri1: "#6cb3ff",
  pri3: "#8ec6ff",
  pri5: "#c9d1d9",
  info0: "#1a4a8a",
  info1: "#388bfd",
  info2: "#79b8ff",
  ...SEMANTIC,
};

const PALETTE_VIOLET: ColorPalette = {
  bg: "#1a0a2e",
  bg1: "#261540",
  bg2: "#352252",
  bd: "#503d6a",
  muted: "#7a6690",
  dim: "#9a88ad",
  tn0: "#1e0e34",
  tn1: "#2a1a46",
  tn2: "#3c2a5a",
  tn3: "#523f70",
  pri: "#bf5af2",
  pri1: "#c96ef5",
  pri3: "#d990f8",
  pri5: "#e5d4f7",
  info0: "#6a2aaa",
  info1: "#9444dd",
  info2: "#b880ee",
  ...SEMANTIC,
};

const PALETTE_TERMINAL: ColorPalette = {
  bg: "#0f1a0f",
  bg1: "#1a261a",
  bg2: "#253225",
  bd: "#3a4a3a",
  muted: "#5a7a5a",
  dim: "#7a9a7a",
  tn0: "#121e12",
  tn1: "#1e2e1e",
  tn2: "#2e402e",
  tn3: "#405540",
  pri: "#4ade80",
  pri1: "#5ee892",
  pri3: "#88f0b0",
  pri5: "#d1fae5",
  info0: "#1a6a3a",
  info1: "#2aaa5a",
  info2: "#70d090",
  ...SEMANTIC,
};

export const PRESETS = {
  default: PALETTE_DEFAULT,
  amber: PALETTE_AMBER,
  github: PALETTE_GITHUB,
  violet: PALETTE_VIOLET,
  terminal: PALETTE_TERMINAL,
} as const;

export type PresetName = keyof typeof PRESETS;

export const PRESET_LABELS: Record<PresetName, string> = {
  default: "Default",
  amber: "Amber",
  github: "GitHub",
  violet: "Violet",
  terminal: "Terminal",
};

export type PaletteConfig =
  | { type: "preset"; name: PresetName }
  | {
      type: "custom";
      surface: HexColor;
      accent: HexColor;
      text: HexColor;
    };

export const DEFAULT_PALETTE = PRESETS.default;
export const DEFAULT_SURFACE: HexColor = PRESETS.default.bg;
export const DEFAULT_ACCENT: HexColor = PRESETS.default.pri;
export const DEFAULT_TEXT: HexColor = PRESETS.default.pri5;

/** Faction identity — NEVER tracks the palette. */
export const FC = {
  corp: "#d7ac61",
  local: "#47d5a6",
  explore: "#a86dd9",
} as const;

/** Faction identity, darker step (for slot gates / borders). */
export const FC0 = {
  corp: "#a87a2a",
  local: "#22946e",
  explore: "#6d3fa0",
} as const;

export type ResourceKey = "S" | "P" | "T" | "M" | "R";
export type ResourceColors = Record<ResourceKey, HexColor>;
export type ResourceNames = Record<ResourceKey, string>;

/**
 * Resource colors partially track the palette: Scrap / Money use semantic
 * green / amber, Tech / Req follow the accent, Parts uses the preset's
 * hand-picked info blue.
 */
export function getResourceColors(p: ColorPalette): ResourceColors {
  return {
    S: p.ok1,
    P: p.info1,
    T: p.pri,
    M: p.warn1,
    R: p.pri,
  };
}

export const RNAMES: ResourceNames = {
  S: "Scrap",
  P: "Parts",
  T: "Tech",
  M: "Money",
  R: "Req",
};

export function hexToHsl(hex: HexColor): HslTuple {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s * 100, l * 100];
}

export function hslToHex(h: number, s: number, l: number): HexColor {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): number => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  const toH = (x: number): string =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toH(f(0))}${toH(f(8))}${toH(f(4))}`;
}

export function mixHex(a: HexColor, b: HexColor, t: number): HexColor {
  const ra = parseInt(a.slice(1, 3), 16);
  const ga = parseInt(a.slice(3, 5), 16);
  const ba = parseInt(a.slice(5, 7), 16);
  const rb = parseInt(b.slice(1, 3), 16);
  const gb = parseInt(b.slice(3, 5), 16);
  const bb = parseInt(b.slice(5, 7), 16);
  const toH = (x: number): string =>
    Math.round(x).toString(16).padStart(2, "0");
  return `#${toH(ra + (rb - ra) * t)}${toH(ga + (gb - ga) * t)}${toH(ba + (bb - ba) * t)}`;
}

/** Derive a full palette from three base colors. Only used for custom. */
export function deriveColors(
  surface: HexColor,
  accent: HexColor,
  text: HexColor,
): ColorPalette {
  const [sh, ss, sl] = hexToHsl(surface);
  const [ah, as, al] = hexToHsl(accent);
  const [th, ts, tl] = hexToHsl(text);
  return {
    bg: surface,
    bg1: hslToHex(sh, ss, sl + 7),
    bg2: hslToHex(sh, ss, sl + 13),
    bd: hslToHex(sh, ss * 0.7, sl + 20),
    muted: hslToHex(th, ts * 0.4, tl * 0.55),
    dim: hslToHex(th, ts * 0.3, tl * 0.7),
    tn0: hslToHex(sh, ss * 0.9, sl + 3),
    tn1: hslToHex(sh, ss * 0.8, sl + 9),
    tn2: hslToHex(sh, ss * 0.7, sl + 15),
    tn3: hslToHex(sh, ss * 0.6, sl + 22),
    pri: accent,
    pri1: hslToHex(ah, as * 0.9, al + 5),
    pri3: hslToHex(ah, as * 0.7, al + 12),
    pri5: hslToHex(ah, as * 0.4, al + 20),
    info0: hslToHex(ah, as * 0.8, al - 15),
    info1: hslToHex(ah, as * 0.9, al - 5),
    info2: hslToHex(ah, as * 0.5, al + 15),
    ...SEMANTIC,
  };
}

export function resolvePalette(config: PaletteConfig): ColorPalette {
  if (config.type === "preset") return PRESETS[config.name];
  return deriveColors(config.surface, config.accent, config.text);
}
