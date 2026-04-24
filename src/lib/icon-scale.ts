/**
 * Icon sizing that scales with configured font size.
 * Uses em units so icons scale with --fs-base from config panel.
 *
 * Since card glyphs are 19px at --fs-base=19px, "md" = 1em (100%).
 * All sizes scale proportionally when user changes font size.
 */

const SCALE = {
  sm: 0.84,   // ~16px at --fs-base=19px
  md: 1,      // ~19px at --fs-base=19px (card size)
  lg: 1.2,    // ~23px at --fs-base=19px
} as const;

type IconToken = keyof typeof SCALE;

/**
 * Get icon size in em units. Icons scale with configured font size.
 *
 * Usage: <Icon size={iconSize("md")} />
 */
export const iconSize = (token: IconToken): string => `${SCALE[token]}em`;
