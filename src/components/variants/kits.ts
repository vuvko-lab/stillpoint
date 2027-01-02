/**
 * Style kits for the UI study: one set of font, corner, border and surface
 * tokens per look. A kit is applied as CSS variables by
 * [./KitScope.tsx](./KitScope.tsx), so every variant works in every kit and
 * the palette, icons and card design stay the game's own.
 */

import type { CSSProperties } from "react";

export type KitId = "now" | "plate" | "draft" | "capsule";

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
};

export const KIT_IDS = Object.keys(KITS) as KitId[];

/** Google Fonts query for every font the kits use. */
export const KIT_FONTS =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Chakra+Petch:wght@500;600;700&family=B612:wght@400;700&family=Lexend:wght@400;500;600;700;800&display=swap";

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
