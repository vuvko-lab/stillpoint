/**
 * Render a `GlyphPart[]` as a stream of colored glyphs. String parts
 * pass through as plain text. Array parts map to:
 *
 *   - `["R", n]` → Requisition diamond
 *   - `[ActionKey]` / `[ActionKey, n]` → action icon (with count)
 *   - `[ResourceKey]` → colored letter via the G atom
 */

import { ACT_ICONS } from "../../lib/game-data";
import type { GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "./Tip";
import { Diamond } from "./Diamond";
import { G } from "./G";

interface RenderGlyphsProps {
  parts: GlyphPart[] | null | undefined;
}

export function RenderGlyphs({ parts }: RenderGlyphsProps) {
  const C = usePalette();
  if (!parts || !parts.length)
    return <span style={{ color: C.muted }}>—</span>;

  return (
    <>
      {parts.map((p, i) => {
        if (Array.isArray(p)) {
          if (p.length >= 2 && p[0] === "R")
            return (
              <Tip
                key={i}
                tip="Requisition — Per-cycle currency. Spend on market cards, dock progress, or faction influence."
              >
                <Diamond value={p[1]} size={16} />
              </Tip>
            );
          const icon = ACT_ICONS[p[0] as keyof typeof ACT_ICONS];
          if (p.length >= 2 && icon) {
            const n = p[1] as number;
            const tipText = `${icon.label}${n > 1 ? " " + n : ""} — ${icon.desc}`;
            return (
              <Tip key={i} tip={tipText}>
                <span
                  style={{
                    fontWeight: 700,
                    color: icon.color,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <span style={{ fontSize: "1.1em" }}>{icon.icon}</span>
                  {n > 1 && <span>{n}</span>}
                </span>
              </Tip>
            );
          }
          if (p.length === 1 && icon) {
            return (
              <Tip key={i} tip={`${icon.label} — ${icon.desc}`}>
                <span
                  style={{ fontWeight: 700, color: icon.color, fontSize: "1.1em" }}
                >
                  {icon.icon}
                </span>
              </Tip>
            );
          }
          return <G key={i} t={p[0]} />;
        }
        return (
          <span key={i} style={{ color: C.pri5 }}>
            {p}
          </span>
        );
      })}
    </>
  );
}
