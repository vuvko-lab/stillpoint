/**
 * Render a `GlyphPart[]` as a stream of inline icons + optional counts.
 *
 * Icon-first format: a bare `["P"]` renders just the Parts icon; `["P", 2]`
 * renders the icon followed by a bold "2" in the icon's color. Strings pass
 * through as plain text, except `"=>"` which renders as a muted chevron —
 * the standard cost→reward separator.
 */

import {
  ACTION_ICONS,
  FACTION_META,
  IconInfluence,
  RESOURCE_ICONS,
  type FactionKey,
} from "./icons";
import type { GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "./Tip";

interface RenderGlyphsProps {
  parts: GlyphPart[] | null | undefined;
  size?: string | number;
}

/** Parse a 2-char influence code like "corp+" → {faction, mode}. */
function parseInf(
  code: string,
): { faction: FactionKey; mode: "gain" | "spend" } | null {
  if (!code.endsWith("+") && !code.endsWith("-")) return null;
  const faction = code.slice(0, -1) as FactionKey;
  if (!(faction in FACTION_META)) return null;
  return { faction, mode: code.endsWith("+") ? "gain" : "spend" };
}

export function RenderGlyphs({ parts, size = "1.1em" }: RenderGlyphsProps) {
  const C = usePalette();
  if (!parts || !parts.length)
    return <span style={{ color: C.muted }}>—</span>;
  const pxSize =
    typeof size === "number"
      ? size
      : size.endsWith("em")
        ? Math.round(parseFloat(size) * 16)
        : parseInt(size, 10) || 18;

  return (
    <>
      {parts.map((p, i) => {
        if (Array.isArray(p)) {
          const code = p[0] as string;
          const n = p.length >= 2 ? (p[1] as number) : undefined;
          const inf = parseInf(code);
          if (inf) {
            const meta = FACTION_META[inf.faction];
            const showN = n !== undefined && n > 1;
            const tipText = `${inf.mode === "gain" ? "Gain" : "Spend"} ${n ?? 1} ${meta.name} influence — ${meta.desc}`;
            return (
              <Tip key={i} tip={tipText}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <IconInfluence
                    faction={inf.faction}
                    color={meta.color}
                    mode={inf.mode}
                    size={pxSize}
                  />
                  {showN && (
                    <span
                      style={{
                        fontWeight: 700,
                        color: meta.color,
                        fontSize: "0.9em",
                      }}
                    >
                      {n}
                    </span>
                  )}
                </span>
              </Tip>
            );
          }
          const reg = RESOURCE_ICONS[code] ?? ACTION_ICONS[code];
          if (reg) {
            const Ic = reg.comp;
            const showN = n !== undefined && n > 1;
            const tipText = `${reg.name}${showN ? ` ${n}` : ""} — ${reg.desc}`;
            return (
              <Tip key={i} tip={tipText}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Ic color={reg.color} size={size} />
                  {showN && (
                    <span
                      style={{
                        fontWeight: 700,
                        color: reg.color,
                        fontSize: "0.9em",
                      }}
                    >
                      {n}
                    </span>
                  )}
                </span>
              </Tip>
            );
          }
        }
        if (typeof p === "string" && p.trim() === "=>")
          return (
            <span key={i} style={{ color: C.muted, fontSize: "0.85em" }}>
              ▸
            </span>
          );
        return (
          <span key={i} style={{ color: C.pri5 }}>
            {p}
          </span>
        );
      })}
    </>
  );
}
