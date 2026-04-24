/**
 * Icon sizing that scales with configured font size.
 * Returns pixel values computed from --fs-base so icons scale when user changes font size.
 *
 * At --fs-base=19px: sm≈16px, md=19px, lg≈23px
 * Scales proportionally when user changes font size in config panel.
 */

export const BASE = 19;

export const SCALE = {
  sm: 16,    // ~84% of base
  md: 19,    // 100% (card size)
  lg: 23,    // ~121% of base
} as const;

export type IconToken = keyof typeof SCALE;

/**
 * Get icon size in pixels, scaled with --fs-base from config.
 * Returns calc() expression so icons scale when font size changes.
 *
 * Usage: <Icon size={iconSize("md")} />
 */
export const iconSize = (token: IconToken): string => {
  const px = SCALE[token];
  return `calc(var(--fs-base) * ${(px / BASE).toFixed(4)})`;
};

/**
 * Get icon size multiplier for em conversion.
 * Useful when you need to extract pixel size from an em value.
 */
export const getIconSizeRatio = (token: IconToken): number => {
  return SCALE[token] / BASE;
};
