/**
 * Verbose glyph renderer for hover popovers — each glyph is annotated
 * with its full label ("⚙ [Parts]") so first-time players can decode the
 * iconography without chasing tooltips.
 */

import type { ReactNode } from "react";
import { fs } from "../../lib/fs";
import {
  ACTION_ICONS,
  FACTION_META,
  IconInfluence,
  RESOURCE_ICONS,
  type FactionKey,
} from "./icons";
import type { GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";

interface DescribeGlyphsProps {
  prefix?: string;
  parts: GlyphPart[] | null | undefined;
  iconSize?: number;
}

function parseInf(
  code: string,
): { faction: FactionKey; mode: "gain" | "spend" } | null {
  if (!code.endsWith("+") && !code.endsWith("-")) return null;
  const faction = code.slice(0, -1) as FactionKey;
  if (!(faction in FACTION_META)) return null;
  return { faction, mode: code.endsWith("+") ? "gain" : "spend" };
}

export function DescribeGlyphs({
  prefix,
  parts,
  iconSize = 14,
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
              size={iconSize}
            />
            <span style={{ color: C.muted, fontSize: fs(11) }}>[{label}]</span>
          </span>,
        );
        continue;
      }
      const reg = RESOURCE_ICONS[code] ?? ACTION_ICONS[code];
      if (!reg) continue;
      const { comp: Ic, color, name } = reg;
      frags.push(
        <span
          key={i}
          style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
        >
          {n !== undefined && n > 1 && (
            <span style={{ fontWeight: 700, color }}>{n}</span>
          )}
          <Ic color={color} size={`${iconSize}px`} />
          <span style={{ color: C.muted, fontSize: fs(11) }}>[{name}]</span>
        </span>,
      );
    } else if (typeof p === "string") {
      const trimmed = p.trim();
      if (!trimmed || trimmed === "," || trimmed === "or") continue;
      if (trimmed === "=>") {
        frags.push(
          <span key={i} style={{ color: C.muted, fontSize: fs(12) }}>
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
        <span style={{ color: C.muted, fontSize: fs(11), fontWeight: 600 }}>
          {prefix}
        </span>
      )}
      {frags}
    </span>
  );
}
