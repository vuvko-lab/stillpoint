# Color Palette Fix: Preserving Hand-Picked Defaults

## The Problem

The `deriveColors()` function generates all UI colors from three base values (surface, accent, text) using HSL math. This works well for custom palettes (Amber, Violet, Terminal, etc.) but **degrades the default palette** — the derived values don't match the hand-picked originals because:

1. HSL conversion is lossy (rounding, hue wrapping)
2. The derivation formula (`sl+7`, `ss*0.7`, etc.) is an approximation, not a reconstruction
3. Some original colors were picked by eye for contrast, not by formula

The result: cards look subtly worse on the default palette — muddied borders, shifted tones, wrong info blue.

## The Solution

Store each preset as **exact hex values** — the full `C` object, not just three base colors. Only use `deriveColors()` when the user picks a fully custom color via the color pickers.

## Code

```typescript
// ── Hand-picked color palettes (exact hex, not derived) ──

interface ColorPalette {
  // Surfaces
  bg: string; bg1: string; bg2: string;
  bd: string; muted: string; dim: string;
  tn0: string; tn1: string; tn2: string; tn3: string;
  // Primary / accent
  pri: string; pri1: string; pri3: string; pri5: string;
  // Semantic (fixed across all palettes)
  ok0: string; ok1: string; ok2: string;
  warn0: string; warn1: string; warn2: string;
  err0: string; err1: string; err2: string;
  // Info (derived from accent in custom, hand-picked in presets)
  info0: string; info1: string; info2: string;
}

// Semantic colors — never change regardless of palette
const SEMANTIC = {
  ok0: "#22946e", ok1: "#47d5a6", ok2: "#9ae8ce",
  warn0: "#a87a2a", warn1: "#d7ac61", warn2: "#ecd7b2",
  err0: "#9c2121", err1: "#d94a4a", err2: "#eb9e9e",
} as const;

// ── Preset palettes: every value hand-picked for contrast ──

const PALETTE_DEFAULT: ColorPalette = {
  bg: "#030230", bg1: "#1d1e44", bg2: "#373659",
  bd: "#514f6f", muted: "#6c6a86", dim: "#88869d",
  tn0: "#111a42", tn1: "#2b2f55", tn2: "#434569", tn3: "#5c5d7d",
  pri: "#ade2ff", pri1: "#b7e5ff", pri3: "#caecff", pri5: "#dcf2ff",
  info0: "#21498a", info1: "#4077d1", info2: "#92b2e5",
  ...SEMANTIC,
};

const PALETTE_AMBER: ColorPalette = {
  bg: "#0a0f1a", bg1: "#1a1c28", bg2: "#2c2a36",
  bd: "#4a4639", muted: "#7a7060", dim: "#9e9080",
  tn0: "#0e1220", tn1: "#1e2030", tn2: "#332e3a", tn3: "#4a4440",
  pri: "#ff9f43", pri1: "#ffb060", pri3: "#ffc888", pri5: "#f5e6d3",
  info0: "#8a5a21", info1: "#d18a40", info2: "#e5b882",
  ...SEMANTIC,
};

const PALETTE_GITHUB: ColorPalette = {
  bg: "#0d1117", bg1: "#161b22", bg2: "#21262d",
  bd: "#30363d", muted: "#6e7681", dim: "#8b949e",
  tn0: "#0f1318", tn1: "#181d24", tn2: "#272c33", tn3: "#363b42",
  pri: "#58a6ff", pri1: "#6cb3ff", pri3: "#8ec6ff", pri5: "#c9d1d9",
  info0: "#1a4a8a", info1: "#388bfd", info2: "#79b8ff",
  ...SEMANTIC,
};

const PALETTE_VIOLET: ColorPalette = {
  bg: "#1a0a2e", bg1: "#261540", bg2: "#352252",
  bd: "#503d6a", muted: "#7a6690", dim: "#9a88ad",
  tn0: "#1e0e34", tn1: "#2a1a46", tn2: "#3c2a5a", tn3: "#523f70",
  pri: "#bf5af2", pri1: "#c96ef5", pri3: "#d990f8", pri5: "#e5d4f7",
  info0: "#6a2aaa", info1: "#9444dd", info2: "#b880ee",
  ...SEMANTIC,
};

const PALETTE_TERMINAL: ColorPalette = {
  bg: "#0f1a0f", bg1: "#1a261a", bg2: "#253225",
  bd: "#3a4a3a", muted: "#5a7a5a", dim: "#7a9a7a",
  tn0: "#121e12", tn1: "#1e2e1e", tn2: "#2e402e", tn3: "#405540",
  pri: "#4ade80", pri1: "#5ee892", pri3: "#88f0b0", pri5: "#d1fae5",
  info0: "#1a6a3a", info1: "#2aaa5a", info2: "#70d090",
  ...SEMANTIC,
};

export const PRESETS = {
  default: PALETTE_DEFAULT,
  amber: PALETTE_AMBER,
  github: PALETTE_GITHUB,
  violet: PALETTE_VIOLET,
  terminal: PALETTE_TERMINAL,
} as const;

// ── Derivation for custom palettes only ──

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  const toH = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toH(f(0))}${toH(f(8))}${toH(f(4))}`;
}

export function deriveColors(surface: string, accent: string, text: string): ColorPalette {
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

// ── Resolve palette: preset name OR custom {surface, accent, text} ──

export type PaletteConfig =
  | { type: "preset"; name: keyof typeof PRESETS }
  | { type: "custom"; surface: string; accent: string; text: string };

export function resolvePalette(config: PaletteConfig): ColorPalette {
  if (config.type === "preset") {
    return PRESETS[config.name];
  }
  return deriveColors(config.surface, config.accent, config.text);
}

// ── Resource colors: some fixed, some track accent ──

export function getResourceColors(palette: ColorPalette) {
  return {
    S: palette.ok1,    // Scrap — always semantic green
    P: palette.info1,  // Parts — blue (tracks info, not ok)
    T: palette.pri,    // Tech — tracks accent
    M: palette.warn1,  // Money — always semantic amber
    R: palette.pri,    // Req — tracks accent
  };
}

// ── Faction colors: always semantic, never derived ──

export const FACTION_COLORS = {
  corp: SEMANTIC.warn1,
  local: SEMANTIC.ok1,
  explore: "#4077d1", // hand-picked blue, NOT info1 (which changes per palette)
} as const;

// Note: explore uses a fixed blue, not palette.info1, because
// changing your palette shouldn't change what "Explorers blue" means.
// Zone colors are a separate configurable system (per-session).
```

## Usage in Zustand Store

```typescript
// settings-store.ts
import { create } from "zustand";
import { resolvePalette, PRESETS, type PaletteConfig, type ColorPalette } from "../lib/colors";

interface SettingsState {
  paletteConfig: PaletteConfig;
  palette: ColorPalette; // resolved, ready to use
  setPalettePreset: (name: keyof typeof PRESETS) => void;
  setPaletteCustom: (surface: string, accent: string, text: string) => void;
}

export const useSettings = create<SettingsState>((set) => ({
  paletteConfig: { type: "preset", name: "default" },
  palette: PRESETS.default,

  setPalettePreset: (name) =>
    set({
      paletteConfig: { type: "preset", name },
      palette: PRESETS[name],
    }),

  setPaletteCustom: (surface, accent, text) =>
    set({
      paletteConfig: { type: "custom", surface, accent, text },
      palette: resolvePalette({ type: "custom", surface, accent, text }),
    }),
}));
```

## Usage in Components

```tsx
// Any component that needs colors:
import { useSettings } from "../stores/settings-store";
import { getResourceColors } from "../lib/colors";

function MyComponent() {
  const palette = useSettings((s) => s.palette);
  const RC = getResourceColors(palette);

  return (
    <div style={{ background: palette.bg, color: palette.pri5 }}>
      <span style={{ color: RC.S }}>4S</span>
      <span style={{ color: RC.P }}>2P</span>
    </div>
  );
}
```

## Config Panel Integration

```tsx
function PaletteSection() {
  const { paletteConfig, setPalettePreset, setPaletteCustom } = useSettings();

  // For custom color pickers, extract current values
  const customColors = paletteConfig.type === "custom"
    ? paletteConfig
    : { surface: PRESETS.default.bg, accent: PRESETS.default.pri, text: PRESETS.default.pri5 };

  return (
    <div>
      {/* Preset buttons — use exact hand-picked palettes */}
      {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((name) => (
        <button
          key={name}
          onClick={() => setPalettePreset(name)}
          className={paletteConfig.type === "preset" && paletteConfig.name === name ? "active" : ""}
        >
          {name}
        </button>
      ))}

      {/* Custom color pickers — only these trigger derivation */}
      <input
        type="color"
        value={customColors.surface}
        onChange={(e) => setPaletteCustom(e.target.value, customColors.accent, customColors.text)}
      />
      <input
        type="color"
        value={customColors.accent}
        onChange={(e) => setPaletteCustom(customColors.surface, e.target.value, customColors.text)}
      />
      <input
        type="color"
        value={customColors.text}
        onChange={(e) => setPaletteCustom(customColors.surface, customColors.accent, e.target.value)}
      />
    </div>
  );
}
```

## Key Principles

1. **Presets are exact** — every hex value is hand-picked, not derived. This guarantees the default look matches the showcase page.

2. **Derivation is for custom only** — `deriveColors()` only runs when the user manually picks a color via the pickers. The presets bypass it entirely.

3. **Semantic colors never change** — green (ok), amber (warn), red (err) are fixed across all palettes. These represent game meaning (success/caution/danger) and must be consistent.

4. **Faction colors are fixed** — Corp amber, Local green, Explorer blue don't change with palette. They're faction identity, not UI theme. The *zone colors* (configurable per-session) are a separate system.

5. **Resource colors partially track palette** — Scrap (green) and Money (amber) use semantic colors. Tech and Req use `palette.pri` so they match the accent. Parts uses `palette.info1` which is hand-picked per preset.

6. **No mutable global** — the prototype mutated a global `C` object on every render. The new system passes `palette` through Zustand. Components read from the store, not from a global.
