/**
 * Compact market-card row used in the right panel: name + RC diamond,
 * card-type badge, dispatch cost→reward strip, log row. The whole
 * surface is wrapped in CardHoverPreview so a hover anywhere shows the
 * full card preview.
 */

import { useMemo } from "react";
import type { Card, GlyphPart } from "../../lib/types";
import { DEFAULT_ZONE_COLORS, usePalette, useSettingsStore } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import { CardArt } from "../atoms/CardArt";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { Tip } from "../atoms/Tip";
import { IconPin, ZONE_ICONS } from "../atoms/icons";
import { ZONES } from "../../lib/game-data";
import { CardHoverPreview } from "./CardNameLink";

const COST_TINT = "#e8944a22";

function splitOnArrow(parts: GlyphPart[]): {
  cost: GlyphPart[];
  reward: GlyphPart[];
} {
  const i = parts.findIndex((p) => typeof p === "string" && p.trim() === "=>");
  if (i < 0) return { cost: [], reward: parts };
  return { cost: parts.slice(0, i), reward: parts.slice(i + 1) };
}

interface MarketCardEntryProps {
  card: Card;
  affordable: boolean;
  canBuy: boolean;
}

export function MarketCardEntry({ card, affordable, canBuy }: MarketCardEntryProps) {
  const C = usePalette();
  const zoneColorsProp = useSettingsStore((s) => s.zoneColors);
  const zoneColors = useMemo(
    () => ({ ...DEFAULT_ZONE_COLORS, ...zoneColorsProp }),
    [zoneColorsProp],
  );
  const isCrew = card.type === "CREW";
  const { cost: dispCost, reward: dispReward } = splitOnArrow(card.disp);
  const hasCost = dispCost.length > 0;

  return (
    <CardHoverPreview card={card} block>
      <div
        data-testid={`market-card-${card.id}`}
        data-market-ok={canBuy && affordable ? "true" : "false"}
        style={{
          position: "relative",
          background: C.bg2,
          borderRadius: 8,
          width: "100%",
          overflow: "hidden",
          border: `1px solid ${canBuy && affordable ? C.pri + "55" : C.bd}`,
          boxShadow: `0 2px 8px ${C.bg}66`,
          opacity: canBuy && !affordable ? 0.45 : 1,
          transition: "all 0.15s",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: 8,
            pointerEvents: "none",
            opacity: 0.55,
          }}
        >
          <CardArt card={card} palette={C} zoneColors={zoneColors} />
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "6px 8px 3px",
          }}
        >
          <span
            style={{
              fontSize: fs("sm"),
              fontWeight: 700,
              color: C.pri5,
              textShadow: `0 1px 4px ${C.bg}, 0 0 8px ${C.bg}`,
            }}
          >
            {card.name}
          </span>
          <Tip tip={`Requisition cost: ${card.rc} (Req to buy / Money per sync)`}>
            <Diamond value={card.rc} size={20} />
          </Tip>
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 8px 4px",
          }}
        >
          <span
            style={{
              fontSize: fs("micro"),
              fontWeight: 800,
              letterSpacing: "0.06em",
              padding: "1px 5px",
              borderRadius: 3,
              background: isCrew ? card.accent + "33" : C.warn1 + "22",
              color: isCrew ? card.accent : C.warn1,
              border: `1px solid ${isCrew ? card.accent + "55" : C.warn1 + "33"}`,
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              lineHeight: 1,
            }}
          >
            {isCrew ? (
              <>
                <IconPin color={card.accent} size="0.9em" />
                CREW
              </>
            ) : (
              "OPP"
            )}
          </span>
          {card.zones.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
              {card.zones.map((z) => {
                const zc = zoneColors[z] || "#888";
                const Ic = ZONE_ICONS[z];
                const zoneName = ZONES.find((zn) => zn.id === z)?.name ?? z;
                if (!Ic) return null;
                return (
                  <Tip key={z} tip={`Zone: ${zoneName}`}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 16,
                        height: 16,
                        borderRadius: 3,
                        background: zc + "33",
                        border: `1px solid ${zc}66`,
                      }}
                    >
                      <Ic color={zc} size={iconSize("sm")} />
                    </span>
                  </Tip>
                );
              })}
            </div>
          )}
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "stretch",
            background: C.tn2 + "cc",
            minHeight: 30,
            borderTop: `1px solid ${C.tn3}44`,
          }}
        >
          <span
            style={{
              fontSize: fs("xs"),
              fontWeight: 700,
              color: C.pri,
              letterSpacing: "0.08em",
              opacity: 0.85,
              padding: "4px 0 4px 8px",
              display: "inline-flex",
              alignItems: "center",
              flexShrink: 0,
              width: 44,
            }}
          >
            DISP
          </span>
          {hasCost && (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  padding: "4px 5px",
                  marginLeft: 5,
                  background: COST_TINT,
                  borderRadius: "3px 0 0 3px",
                  fontSize: fs("sm"),
                  fontWeight: 700,
                }}
              >
                <RenderGlyphs parts={dispCost} size={iconSize("md")} />
              </div>
              <div
                style={{
                  width: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(to right, #e8944a18, transparent)",
                }}
              >
                <svg viewBox="0 0 10 14" width="8" height="12" style={{ display: "block" }}>
                  <path d="M2 1 L8 7 L2 13" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </>
          )}
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 2,
              padding: hasCost ? "4px 6px 4px 0" : "4px 6px 4px 5px",
              fontSize: fs("sm"),
              fontWeight: 700,
              flexWrap: "wrap",
            }}
          >
            <RenderGlyphs parts={dispReward} size={iconSize("md")} />
          </div>
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 3,
            background: C.tn0 + "dd",
            padding: "4px 8px 4px 0",
            fontSize: fs("sm"),
            fontWeight: 700,
          }}
        >
          <span
            style={{
              fontSize: fs("xs"),
              fontWeight: 700,
              color: C.muted,
              letterSpacing: "0.08em",
              opacity: 0.75,
              padding: "0 0 0 8px",
              display: "inline-flex",
              alignItems: "center",
              flexShrink: 0,
              width: 44,
            }}
          >
            LOG
          </span>
          {card.logE ? (
            <RenderGlyphs parts={card.logE} size={iconSize("md")} />
          ) : (
            <span style={{ fontSize: fs("xs"), color: C.muted }}>—</span>
          )}
        </div>
      </div>
    </CardHoverPreview>
  );
}
