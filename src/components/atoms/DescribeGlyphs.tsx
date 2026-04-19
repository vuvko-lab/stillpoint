/**
 * Verbose glyph renderer for hover popovers — each glyph is annotated
 * with its full label (e.g. "+1S [Scrap]") so first-time players can
 * decode the iconography without chasing tooltips.
 */

import { ACT_ICONS, RNAME_FULL } from "../../lib/game-data";
import type { GlyphPart } from "../../lib/types";
import {
  usePalette,
  useResourceColors,
} from "../../stores/settings-store";
import { Diamond } from "./Diamond";
import type { ReactNode } from "react";

interface DescribeGlyphsProps {
  prefix?: string;
  parts: GlyphPart[] | null | undefined;
}

export function DescribeGlyphs({ prefix, parts }: DescribeGlyphsProps) {
  const C = usePalette();
  const RC = useResourceColors();
  if (!parts || !parts.length) return null;

  const frags: ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (Array.isArray(p)) {
      if (p[0] === "R" && p.length >= 2) {
        frags.push(
          <span key={i}>
            <Diamond value={p[1]} size={14} />{" "}
            <span style={{ color: C.muted, fontSize: 11 }}>[Req]</span>
          </span>,
        );
      } else {
        const icon = ACT_ICONS[p[0] as keyof typeof ACT_ICONS];
        if (icon) {
          const n = p.length >= 2 ? (p[1] as number) : 1;
          frags.push(
            <span key={i} style={{ color: icon.color, fontWeight: 700 }}>
              {icon.icon}
              {n > 1 && n}{" "}
              <span style={{ color: C.muted, fontSize: 11 }}>[{icon.label}]</span>
            </span>,
          );
        } else {
          const name = (RNAME_FULL as Record<string, string>)[p[0]];
          const color = (RC as Record<string, string>)[p[0]];
          if (name) {
            frags.push(
              <span key={i}>
                <span style={{ fontWeight: 700, color }}>{p[0]}</span>{" "}
                <span style={{ color: C.muted, fontSize: 11 }}>[{name}]</span>
              </span>,
            );
          }
        }
      }
    } else if (typeof p === "string") {
      const trimmed = p.trim();
      if (trimmed && trimmed !== "," && trimmed !== "or")
        frags.push(
          <span key={i} style={{ color: C.pri5, fontWeight: 600 }}>
            {p}
          </span>,
        );
    }
  }
  if (!frags.length) return null;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        flexWrap: "wrap",
      }}
    >
      {prefix && (
        <span style={{ color: C.muted, fontSize: 11, fontWeight: 600 }}>
          {prefix}
        </span>
      )}
      {frags}
    </span>
  );
}
