/** Design base matches the settings-store default (19 px). */
const BASE = 19;

/**
 * Scale a design-time px value to a CSS calc() expression that tracks
 * the --fs-base CSS variable set by GlobalStyles.
 *
 * Usage: style={{ fontSize: fs(12) }}
 */
export const fs = (px: number): string =>
  `calc(var(--fs-base) * ${(px / BASE).toFixed(4)})`;
