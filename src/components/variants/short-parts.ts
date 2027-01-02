/** The first effect of a card, for places too small for conditions. */

import type { GlyphPart } from "../../lib/types";

export function shortParts(parts: GlyphPart[] | null | undefined): GlyphPart[] {
  const all = parts ?? [];
  if (!all.length) return ["\u2013"];
  const stop = all.findIndex((part) => typeof part === "string" && part.trim() !== "=>");
  return stop < 0 ? all : [...all.slice(0, stop), "+"];
}
