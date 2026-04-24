/**
 * Verbose glyph renderer for hover popovers — each glyph is annotated
 * with its full label ("⚙ [Parts]") so first-time players can decode the
 * iconography without chasing tooltips.
 */

import type { ReactNode } from "react";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import {
  ACTION_ICONS,
  FACTION_META,
  IconInfluence,
  RESOURCE_ICONS,
} from "./icons";
import type { GlyphPart } from "../../lib/types";
import { parseInf } from "../../lib/glyph-utils";
import { usePalette } from "../../stores/settings-store";

interface DescribeGlyphsProps {
  prefix?: string;
  parts: GlyphPart[] | null | undefined;
  iconSize?: "sm" | "md" | "lg";
}

export function DescribeGlyphs({
  prefix,
  parts,
  iconSize: iconSizeToken = "md",
}: DescribeGlyphsProps) {
  const C = usePalette();
  if (!parts || !parts.length) return null;

  const frags: ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (Array.isArray(p)) {
      const code = p[0] as string;
      const n = p.length >= 2 ? (p[1] as number) : undefined;
      const inf = parseInf(code);
      if (inf) {
        const meta = FACTION_META[inf.faction];
        const label = `${inf.mode === "gain" ? "+" : "-"}${meta.name}`;
        frags.push(
          <span
            key={i}
            style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
          >
            <IconInfluence
              faction={inf.faction}
              color={meta.color}
              mode={inf.mode}
              size={iconSize(iconSizeToken)}
            />
            <span style={{ color: C.muted, fontSize: fs("xs") }}>[{label}]</span>
          </span>,
        );
        continue;
      }
      const reg = RESOURCE_ICONS[code] ?? ACTION_ICONS[code];
      if (!reg) continue;
      const { comp: Ic, color } = reg;
      const abbrev = n !== undefined && n > 1 ? `${code}${n}` : code;
      frags.push(
        <span
          key={i}
          style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
        >
          {n !== undefined && n > 1 && (
            <span style={{ fontWeight: 700, color }}>{n}</span>
          )}
          <Ic color={color} size={iconSize(iconSizeToken) as any} />
          <span style={{ color: C.muted, fontSize: fs("xs") }}>[{abbrev}]</span>
        </span>,
      );
    } else if (typeof p === "string") {
      const trimmed = p.trim();
      if (!trimmed || trimmed === "," || trimmed === "or") continue;
      if (trimmed === "=>") {
        frags.push(
          <span key={i} style={{ color: C.muted, fontSize: fs("sm") }}>
            ▸
          </span>,
        );
        continue;
      }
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
        gap: 4,
        flexWrap: "wrap",
      }}
    >
      {prefix && (
        <span style={{ color: C.muted, fontSize: fs("xs"), fontWeight: 600 }}>
          {prefix}
        </span>
      )}
      {frags}
    </span>
  );
}
