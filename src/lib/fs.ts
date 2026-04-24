/** Design base matches the settings-store default (19 px). */
const BASE = 19;

/** Semantic font size scale. */
const SCALE = {
  micro: 10,    // cramped badge labels, DISP/LOG in compact rows
  xs: 11,       // section micro-labels, captions, attribution, button labels
  sm: 12,       // body values, glyph rows, inline counters, card names in lists
  base: 14,     // interactive text, narrative choices, panel section headings
  md: 16,       // physical card name, modal/overlay titles
  lg: 18,       // sub-display numbers (pile count, sync big number, station name)
  xl: 22,       // narrative story title
  display: 24,  // loading title, game-over outcome, promotion hex glyph
  hero: 52,     // main menu decorative glyph
} as const;

type FontToken = keyof typeof SCALE;

/**
 * Scale a semantic font size token to a CSS calc() expression that tracks
 * the --fs-base CSS variable set by GlobalStyles.
 *
 * Usage: style={{ fontSize: fs("base") }}, style={{ fontSize: fs("xs") }}
 */
export const fs = (token: FontToken): string => {
  const px = SCALE[token];
  return `calc(var(--fs-base) * ${(px / BASE).toFixed(4)})`;
};
