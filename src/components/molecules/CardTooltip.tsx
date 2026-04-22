/**
 * Rich tooltip body shown when the player hovers a card. Walks the card's
 * dispatch + log glyphs and lists each unique atom once with its
 * human-readable name + description, so the hover panel doubles as a
 * glossary. Compatible with the `Tip` atom's `wide` mode.
 */

import type { Card, GlyphPart } from "../../lib/types";
import { ZONES } from "../../lib/game-data";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import {
  ACTION_ICONS,
  FACTION_META,
  IconInfluence,
  RESOURCE_ICONS,
  ZONE_ICONS,
  type FactionKey,
  type IconEntry,
} from "../atoms/icons";
import { RenderGlyphs } from "../atoms/RenderGlyphs";

interface LegendRow {
  key: string;
  entry: IconEntry;
  inf?: { faction: FactionKey; mode: "gain" | "spend" };
}

function parseInf(
  code: string,
): { faction: FactionKey; mode: "gain" | "spend" } | null {
  if (!code.endsWith("+") && !code.endsWith("-")) return null;
  const faction = code.slice(0, -1) as FactionKey;
  if (!(faction in FACTION_META)) return null;
  return { faction, mode: code.endsWith("+") ? "gain" : "spend" };
}

/** Dedupe glyphs in source order, keep only codes we can describe. */
function collectLegend(parts: GlyphPart[] | null | undefined): LegendRow[] {
  if (!parts) return [];
  const seen = new Set<string>();
  const rows: LegendRow[] = [];
  for (const p of parts) {
    if (!Array.isArray(p)) continue;
    const code = p[0];
    if (typeof code !== "string" || seen.has(code)) continue;
    seen.add(code);
    const inf = parseInf(code);
    if (inf) {
      const meta = FACTION_META[inf.faction];
      rows.push({
        key: code,
        inf,
        entry: {
          comp: RESOURCE_ICONS.S.comp, // unused — influence uses IconInfluence
          color: meta.color,
          name: `${inf.mode === "gain" ? "Gain" : "Spend"} ${meta.name} influence`,
          desc: meta.desc,
        },
      });
      continue;
    }
    const entry = RESOURCE_ICONS[code] ?? ACTION_ICONS[code];
    if (entry) rows.push({ key: code, entry });
  }
  return rows;
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const C = usePalette();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div
        style={{
          fontSize: fs(9),
          fontWeight: 700,
          letterSpacing: "0.12em",
          color: C.muted,
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: fs(12), lineHeight: 1.4 }}>{children}</div>
    </div>
  );
}

function LegendList({ rows }: { rows: LegendRow[] }) {
  const C = usePalette();
  if (!rows.length) return null;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        marginTop: 4,
        paddingTop: 4,
        borderTop: `1px solid ${C.bd}33`,
      }}
    >
      {rows.map(({ key, entry, inf }) => {
        const Ic = entry.comp;
        return (
          <div
            key={key}
            style={{ display: "flex", alignItems: "flex-start", gap: 6 }}
          >
            <span style={{ flexShrink: 0, marginTop: 1 }}>
              {inf ? (
                <IconInfluence
                  faction={inf.faction}
                  color={entry.color}
                  mode={inf.mode}
                  size={14}
                />
              ) : (
                <Ic color={entry.color} size="14px" />
              )}
            </span>
            <div style={{ fontSize: fs(11), lineHeight: 1.35 }}>
              <span style={{ color: entry.color, fontWeight: 600 }}>
                {entry.name}
              </span>
              <span style={{ color: C.muted }}> — {entry.desc}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface Props {
  card: Card;
  zoneColors?: Record<string, string>;
}

export function CardTooltip({ card, zoneColors = {} }: Props) {
  const C = usePalette();
  const isCrew = card.type === "CREW";

  const typeLabel = isCrew ? "CREW" : "OPPORTUNITY";
  const typeDesc = isCrew
    ? "Permanent. Returns to your hand at the start of every cycle."
    : "Opportunity. After dispatch or log, goes to the discard pile.";

  // Docks accepts every card regardless of listed zones.
  const zoneIds = card.zones.includes("docks")
    ? card.zones
    : [...card.zones, "docks"];
  const zoneRecords = zoneIds
    .map((id) => ZONES.find((z) => z.id === id))
    .filter((z): z is NonNullable<typeof z> => !!z);

  const dispLegend = collectLegend(card.disp);
  const logLegend = collectLegend(card.logE);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        textAlign: "left",
      }}
    >
      <div>
        <div
          style={{
            fontSize: fs(15),
            fontWeight: 700,
            color: card.accent,
            lineHeight: 1.1,
          }}
        >
          {card.name}
        </div>
        {isCrew && card.title && (
          <div style={{ fontSize: fs(11), color: C.dim, marginTop: 2 }}>
            {card.title}
          </div>
        )}
      </div>

      <Section label="TYPE">
        <span style={{ fontWeight: 700, color: isCrew ? card.accent : C.pri5 }}>
          {typeLabel}
        </span>
        <span style={{ color: C.muted }}> — {typeDesc}</span>
      </Section>

      <Section label="ZONES">
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 3 }}
        >
          {zoneRecords.map((z) => {
            const Ic = ZONE_ICONS[z.id];
            const zc = zoneColors[z.id] || z.color;
            return (
              <span
                key={z.id}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  padding: "1px 5px",
                  borderRadius: 3,
                  background: zc + "22",
                  border: `1px solid ${zc}44`,
                  fontSize: fs(10),
                  fontWeight: 700,
                  color: zc,
                  letterSpacing: "0.04em",
                }}
              >
                {Ic && <Ic color={zc} size="11px" />}
                {z.name}
              </span>
            );
          })}
        </div>
        <span style={{ color: C.muted }}>
          This card can only be dispatched to the zones above.
        </span>
      </Section>

      <Section label="DISPATCH">
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <RenderGlyphs parts={card.disp} size="16px" />
        </div>
        <div style={{ color: C.muted, marginTop: 3 }}>
          Triggers when the card is placed onto a zone slot.
        </div>
        <LegendList rows={dispLegend} />
      </Section>

      <Section label="LOG">
        {card.logE && card.logE.length ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <RenderGlyphs parts={card.logE} size="16px" />
            </div>
            <div style={{ color: C.muted, marginTop: 3 }}>
              Triggers when the card stays in hand at the end of dispatch.
            </div>
            <LegendList rows={logLegend} />
          </>
        ) : (
          <span style={{ color: C.muted }}>No log effect.</span>
        )}
      </Section>

      {card.tip && (
        <div
          style={{
            fontSize: fs(11),
            fontStyle: "italic",
            color: C.dim,
            paddingTop: 6,
            borderTop: `1px solid ${C.bd}33`,
          }}
        >
          {card.tip}
        </div>
      )}
    </div>
  );
}
