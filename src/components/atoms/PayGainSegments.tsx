/**
 * Render a glyph row with the unified "Pay → Gain" treatment.
 *
 *  - Splits the row on " or " (the conjunction `joinPickOneLabels`
 *    inserts) so each pickOne / logPickOne branch gets its own segment.
 *  - Per branch, splits on "=>" — present means Pay → Gain (red-tinted
 *    cost chip + IconArrow + plain gain), absent means a plain glyph
 *    row.
 *  - Branches are joined by a small muted "or" separator.
 */

import type { GlyphPart } from "../../lib/types";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import { usePalette } from "../../stores/settings-store";
import { IconArrow } from "./icons";
import { RenderGlyphs } from "./RenderGlyphs";

function splitOnArrow(parts: GlyphPart[]): {
  cost: GlyphPart[];
  reward: GlyphPart[];
} {
  const i = parts.findIndex(
    (p) => typeof p === "string" && p.trim() === "=>",
  );
  if (i < 0) return { cost: [], reward: parts };
  return { cost: parts.slice(0, i), reward: parts.slice(i + 1) };
}

function splitOnOr(parts: GlyphPart[]): GlyphPart[][] {
  const segs: GlyphPart[][] = [];
  let cur: GlyphPart[] = [];
  for (const p of parts) {
    if (typeof p === "string" && p.trim().toLowerCase() === "or") {
      segs.push(cur);
      cur = [];
    } else {
      cur.push(p);
    }
  }
  segs.push(cur);
  return segs.filter((s) => s.length > 0);
}

interface PayGainSegmentsProps {
  parts: GlyphPart[];
  /** Glyph icon size — defaults to `iconSize("md")` to match card rows. */
  size?: string | number;
}

export function PayGainSegments({ parts, size = iconSize("md") }: PayGainSegmentsProps) {
  const C = usePalette();
  const segments = splitOnOr(parts);
  return (
    <>
      {segments.map((seg, i) => {
        const { cost, reward } = splitOnArrow(seg);
        const hasCost = cost.length > 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              flexWrap: "wrap",
            }}
          >
            {i > 0 && (
              <span
                style={{
                  fontSize: fs("xs"),
                  color: C.muted,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  margin: "0 2px",
                }}
              >
                or
              </span>
            )}
            {hasCost && (
              <>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    background: C.err0 + "33",
                    border: `1px solid ${C.err0}55`,
                    padding: "1px 5px",
                    borderRadius: 3,
                    fontSize: fs("sm"),
                    fontWeight: 600,
                  }}
                >
                  <RenderGlyphs parts={cost} size={size} />
                </span>
                <IconArrow color={C.muted} size="11px" />
              </>
            )}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
                fontSize: fs("sm"),
                fontWeight: 600,
              }}
            >
              <RenderGlyphs parts={reward} size={size} />
            </span>
          </span>
        );
      })}
    </>
  );
}
