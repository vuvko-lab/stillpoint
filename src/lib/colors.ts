/**
 * Color system: HSL math, derived palette, semantic overrides, presets.
 *
 * Extracted from the single-file prototype. `C` and `RC` are intentionally
 * mutable singletons: the prototype's inline `style={{ color: C.pri }}`
 * references rely on the same object reference being updated in place when
 * the palette changes. Phase 3+ will replace inline styles with Tailwind
 * classes / CSS variables; at that point the mutation pattern can be
 * replaced with a store-driven approach.
 */

export type HexColor = string;
export type HslTuple = readonly [number, number, number];

export interface BasePalette {
  surface: HexColor;
  accent: HexColor;
  text: HexColor;
}

export interface DerivedColors {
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

export interface FactionColors {
  corp: HexColor;
  local: HexColor;
  explore: HexColor;
}

export type ResourceKey = "S" | "P" | "T" | "M" | "R";
export type ResourceColors = Record<ResourceKey, HexColor>;
export type ResourceNames = Record<ResourceKey, string>;

export interface PalettePreset {
  label: string;
  s: HexColor;
  a: HexColor;
  t: HexColor;
  c: HexColor;
}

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

export function deriveColors(
  surface: HexColor,
  accent: HexColor,
  text: HexColor,
): DerivedColors {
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
    ok0: "#22946e",
    ok1: "#47d5a6",
    ok2: "#9ae8ce",
    warn0: "#a87a2a",
    warn1: "#d7ac61",
    warn2: "#ecd7b2",
    err0: "#9c2121",
    err1: "#d94a4a",
    err2: "#eb9e9e",
    info0: hslToHex(ah, as * 0.8, al - 15),
    info1: hslToHex(ah, as * 0.9, al - 5),
    info2: hslToHex(ah, as * 0.5, al + 15),
  };
}

export const DEFAULT_SURFACE: HexColor = "#030230";
export const DEFAULT_ACCENT: HexColor = "#ade2ff";
export const DEFAULT_TEXT: HexColor = "#dcf2ff";

// Semantic colors are fixed (never derived from accent). Applied both
// at module init and on every palette change inside applyPalette.
function overrideSemantic(target: DerivedColors): void {
  target.ok0 = "#22946e";
  target.ok1 = "#47d5a6";
  target.ok2 = "#9ae8ce";
  target.warn0 = "#a87a2a";
  target.warn1 = "#d7ac61";
  target.warn2 = "#ecd7b2";
  target.err0 = "#9c2121";
  target.err1 = "#d94a4a";
  target.err2 = "#eb9e9e";
  target.info0 = "#21498a";
  target.info1 = "#4077d1";
  target.info2 = "#92b2e5";
}

export const C: DerivedColors = deriveColors(
  DEFAULT_SURFACE,
  DEFAULT_ACCENT,
  DEFAULT_TEXT,
);
overrideSemantic(C);

export const FC: FactionColors = {
  corp: C.warn1,
  local: C.ok1,
  explore: C.info1,
};

export const FC0: FactionColors = {
  corp: C.warn0,
  local: C.ok0,
  explore: C.info0,
};

export const RC: ResourceColors = {
  S: "#47d5a6",
  P: "#4077d1",
  T: C.pri,
  M: "#d7ac61",
  R: C.pri,
};

export const RNAMES: ResourceNames = {
  S: "Scrap",
  P: "Parts",
  T: "Tech",
  M: "Money",
  R: "Req",
};

/**
 * Re-derives colors from a new base palette and mutates the shared `C` and
 * `RC` singletons in place, so components reading those objects pick up the
 * new values on the next render without a re-import.
 */
export function applyPalette(palette: BasePalette): void {
  const derived = deriveColors(palette.surface, palette.accent, palette.text);
  Object.assign(C, derived);
  overrideSemantic(C);
  RC.T = C.pri;
  RC.R = C.pri;
}

export const PALETTE_PRESETS: readonly PalettePreset[] = [
  {
    label: "Default",
    s: DEFAULT_SURFACE,
    a: DEFAULT_ACCENT,
    t: DEFAULT_TEXT,
    c: DEFAULT_ACCENT,
  },
  { label: "Amber", s: "#0a0f1a", a: "#ff9f43", t: "#f5e6d3", c: "#ff9f43" },
  { label: "GitHub", s: "#0d1117", a: "#58a6ff", t: "#c9d1d9", c: "#58a6ff" },
  { label: "Violet", s: "#1a0a2e", a: "#bf5af2", t: "#e5d4f7", c: "#bf5af2" },
  { label: "Terminal", s: "#0f1a0f", a: "#4ade80", t: "#d1fae5", c: "#4ade80" },
];
