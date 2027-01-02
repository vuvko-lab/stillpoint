/**
 * Style kits for the UI study: one set of font, corner, border and surface
 * tokens per look. A kit is applied as CSS variables by
 * [./KitScope.tsx](./KitScope.tsx), so every variant works in every kit and
 * the palette, icons and card design stay the game's own.
 */

import type { CSSProperties } from "react";

export type KitId = "now" | "plate" | "draft" | "capsule" | DraftKitId;

/** Styles grown from Blueprint. */
export type DraftKitId = "grid" | "cut" | "title" | "cyano" | "glow";

export interface Kit {
  id: KitId;
  name: string;
  /** One line on what the kit changes. */
  idea: string;
  vars: Record<`--v-${string}`, string>;
}

export const KITS: Record<KitId, Kit> = {
  now: {
    id: "now",
    name: "Tidied current",
    idea: "DM Sans and round corners, cut down to three corner sizes",
    vars: {
      "--v-display": '"DM Sans", sans-serif',
      "--v-body": '"DM Sans", sans-serif',
      "--v-track": "0.04em",
      "--v-title-case": "none",
      "--v-num-weight": "800",
      "--v-r-s": "4px",
      "--v-r-m": "6px",
      "--v-r-l": "10px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "2px",
      "--v-line": "35%",
      "--v-fill": "rgba(3,2,48,0.86)",
      "--v-raise": "none",
      "--v-ticks": "none",
    },
  },
  plate: {
    id: "plate",
    name: "Hull plate",
    idea: "Cut corners, thick edges and a squared font, like station hardware",
    vars: {
      "--v-display": '"Chakra Petch", "DM Sans", sans-serif',
      "--v-body": '"DM Sans", sans-serif',
      "--v-track": "0.05em",
      "--v-title-case": "uppercase",
      "--v-num-weight": "700",
      "--v-r-s": "5px",
      "--v-r-m": "9px",
      "--v-r-l": "14px",
      "--v-corner": "bevel",
      "--v-bw": "2px",
      "--v-bw-strong": "3px",
      "--v-line": "60%",
      "--v-fill": "linear-gradient(#171a44, #0b0c36)",
      "--v-raise": "inset 0 1px 0 rgba(173,226,255,0.16), 0 3px 0 rgba(0,0,20,0.75)",
      "--v-ticks": "none",
    },
  },
  draft: {
    id: "draft",
    name: "Blueprint",
    idea: "Square corners, hairlines and corner ticks that continue the Helene drawing",
    vars: {
      "--v-display": '"B612", "DM Sans", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.02em",
      "--v-title-case": "none",
      "--v-num-weight": "700",
      "--v-r-s": "0px",
      "--v-r-m": "0px",
      "--v-r-l": "0px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "1px",
      "--v-line": "45%",
      "--v-fill": "rgba(4,12,48,0.82)",
      "--v-raise": "none",
      "--v-ticks": "block",
    },
  },
  capsule: {
    id: "capsule",
    name: "Capsule",
    idea: "Big round corners and a thick lower lip, so pieces look pressable",
    vars: {
      "--v-display": '"Lexend", "DM Sans", sans-serif',
      "--v-body": '"Lexend", "DM Sans", sans-serif',
      "--v-track": "0",
      "--v-title-case": "none",
      "--v-num-weight": "800",
      "--v-r-s": "8px",
      "--v-r-m": "13px",
      "--v-r-l": "20px",
      "--v-corner": "round",
      "--v-bw": "2px",
      "--v-bw-strong": "3px",
      "--v-line": "55%",
      "--v-fill": "#121440",
      "--v-raise": "0 4px 0 rgba(0,0,24,0.85)",
      "--v-ticks": "none",
    },
  },
  grid: {
    id: "grid",
    name: "Graph paper",
    idea: "Blueprint with a fine survey grid printed on every panel",
    vars: {
      "--v-display": '"B612", "DM Sans", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.02em",
      "--v-title-case": "none",
      "--v-num-weight": "700",
      "--v-r-s": "0px",
      "--v-r-m": "0px",
      "--v-r-l": "0px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "1px",
      "--v-line": "60%",
      "--v-fill": "linear-gradient(rgba(125,200,255,0.11) 1px, transparent 1px) 0 0 / 10px 10px, linear-gradient(90deg, rgba(125,200,255,0.11) 1px, transparent 1px) 0 0 / 10px 10px, rgba(4,16,58,0.92)",
      "--v-raise": "none",
      "--v-ticks": "block",
    },
  },
  cut: {
    id: "cut",
    name: "Cut sheet",
    idea: "Blueprint lines with the cut corners and squared titles of Hull plate",
    vars: {
      "--v-display": '"Chakra Petch", "DM Sans", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.05em",
      "--v-title-case": "uppercase",
      "--v-num-weight": "700",
      "--v-r-s": "5px",
      "--v-r-m": "9px",
      "--v-r-l": "14px",
      "--v-corner": "bevel",
      "--v-bw": "1px",
      "--v-bw-strong": "2px",
      "--v-line": "65%",
      "--v-fill": "rgba(4,14,52,0.9)",
      "--v-raise": "none",
      "--v-ticks": "none",
    },
  },
  title: {
    id: "title",
    name: "Title block",
    idea: "A double frame and drafting letters, like the corner of a ship plan",
    vars: {
      "--v-display": '"Share Tech", "B612", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.03em",
      "--v-title-case": "none",
      "--v-num-weight": "400",
      "--v-r-s": "0px",
      "--v-r-m": "0px",
      "--v-r-l": "0px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "2px",
      "--v-line": "70%",
      "--v-fill": "rgba(4,12,48,0.92)",
      "--v-raise": "inset 0 0 0 2px #050a32, inset 0 0 0 3px rgba(173,226,255,0.3)",
      "--v-ticks": "none",
    },
  },
  cyano: {
    id: "cyano",
    name: "Cyanotype",
    idea: "Real blueprint blue, with paler lines. The brightest of the set",
    vars: {
      "--v-display": '"B612", "DM Sans", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.02em",
      "--v-title-case": "none",
      "--v-num-weight": "700",
      "--v-r-s": "0px",
      "--v-r-m": "0px",
      "--v-r-l": "0px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "1px",
      "--v-line": "90%",
      "--v-fill": "linear-gradient(rgba(20,72,140,0.95), rgba(14,56,116,0.95))",
      "--v-raise": "0 2px 10px rgba(0,0,24,0.55)",
      "--v-ticks": "block",
    },
  },
  glow: {
    id: "glow",
    name: "Projection",
    idea: "The drawing as light: clear panels and glowing lines",
    vars: {
      "--v-display": '"B612", "DM Sans", sans-serif',
      "--v-body": '"B612", "DM Sans", sans-serif',
      "--v-track": "0.02em",
      "--v-title-case": "none",
      "--v-num-weight": "700",
      "--v-r-s": "0px",
      "--v-r-m": "0px",
      "--v-r-l": "0px",
      "--v-corner": "round",
      "--v-bw": "1px",
      "--v-bw-strong": "1px",
      "--v-line": "85%",
      "--v-fill": "rgba(8,30,80,0.55)",
      "--v-raise": "0 0 12px rgba(90,190,255,0.28), inset 0 0 14px rgba(90,190,255,0.16)",
      "--v-ticks": "block",
    },
  },
};

export const KIT_IDS = Object.keys(KITS) as KitId[];

export const DRAFT_KIT_IDS: DraftKitId[] = ["grid", "cut", "title", "cyano", "glow"];

/** Google Fonts query for every font the kits use. */
export const KIT_FONTS =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Chakra+Petch:wght@500;600;700&family=B612:wght@400;700&family=Share+Tech&family=Lexend:wght@400;500;600;700;800&display=swap";

export const DISPLAY: CSSProperties = {
  fontFamily: "var(--v-display)",
  letterSpacing: "var(--v-track)",
};

export const NUMERAL: CSSProperties = {
  fontFamily: "var(--v-display)",
  fontWeight: "var(--v-num-weight)" as CSSProperties["fontWeight"],
  lineHeight: 1,
};

/** Corner in the kit's own shape. Browsers without `corner-shape` round it. */
export function corner(size: "s" | "m" | "l"): CSSProperties {
  return {
    borderRadius: `var(--v-r-${size})`,
    cornerShape: "var(--v-corner)",
  } as CSSProperties;
}

/** A colour at some strength, as the kits only ever mix towards clear. */
export const tint = (color: string, percent: number | string): string =>
  `color-mix(in srgb, ${color} ${typeof percent === "number" ? `${percent}%` : percent}, transparent)`;
