/**
 * Card primitive (200×280, full-bleed procedural art background).
 *
 * Two vertical layers: the procedural art via `CardArt` sits absolute
 * inset:5px; the content (name bar, badge row, dispatch bar, log bar)
 * floats above with gradient panels + backdrop blur for readability.
 * Peek mode tucks the bottom 80px below the hand; hover raises it.
 *
 * `anim` selects the playback animation class:
 *   - "deal" — card slides up from below (new hand)
 *   - "dispatch" — card pulses and fades on placement
 *   - "log" — brightness flash on log phase
 */

import { useMemo, useState, type CSSProperties } from "react";
import type { HexColor } from "../../lib/colors";
import type { Card, GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { CardArt } from "../atoms/CardArt";
import { ZONE_ICONS } from "../atoms/icons";
import { ZONES } from "../../lib/game-data";
import { CardTooltip } from "./CardTooltip";

export const CARD_W = 200;
export const CARD_H = 280;
export const PEEK_HIDE = 80;

const COST_TINT = "#e8944a22";

export type CardAnim = "" | "deal" | "dispatch" | "log" | "discard";

/** Split a dispatch glyph array on "=>" into (cost, reward). */
function splitOnArrow(parts: GlyphPart[]): { cost: GlyphPart[]; reward: GlyphPart[] } {
  const i = parts.findIndex((p) => typeof p === "string" && p.trim() === "=>");
  if (i < 0) return { cost: [], reward: parts };
  return { cost: parts.slice(0, i), reward: parts.slice(i + 1) };
}

interface CardCompProps {
  card: Card;
  selected?: boolean;
  onSelect?: (card: Card) => void;
  disabled?: boolean;
  zoneColors?: Record<string, HexColor>;
  peek?: boolean;
  anim?: CardAnim;
  animDelay?: number;
  tutGlow?: boolean;
}

export function CardComp({
  card,
  selected = false,
  onSelect,
  disabled = false,
  zoneColors: zoneColorsProp,
  peek = false,
  anim = "",
  animDelay = 0,
  tutGlow = false,
}: CardCompProps) {
  const C = usePalette();
  const isCrew = card.type === "CREW";
  const zones = [...card.zones];
  if (!zones.includes("docks")) zones.push("docks");
  const [hov, setHov] = useState(false);

  // Build zone colors with defaults for any missing zones
  const zoneColors = useMemo(() => {
    const defaults: Record<string, HexColor> = {
      // Faction zones — fixed identity colors
      corp: "#d7ac61",
      local: "#47d5a6",
      explore: "#a86dd9",
      // Common zones — use live palette
      market: C.pri,
      connect: C.pri,
      shop: C.dim,
      docks: C.pri,
    };
    // Merge provided colors with defaults (provided colors take precedence)
    return { ...defaults, ...zoneColorsProp };
  }, [zoneColorsProp, C]);

  let ty = 0;
  if (peek && !selected && !hov) ty = PEEK_HIDE;
  if (peek && hov && !selected) ty = 4;
  if (selected) ty = -10;

  const animClass =
    anim === "deal"
      ? "card-deal"
      : anim === "dispatch"
        ? "card-dispatch"
        : anim === "log"
          ? "card-log"
          : anim === "discard"
            ? "card-discard"
            : "";
  const tutClass = tutGlow ? "tut-glow" : "";

  const rootStyle: CSSProperties = {
    width: CARD_W,
    height: CARD_H,
    position: "relative",
    background: C.bg2,
    overflow: "hidden",
    border: `2px solid ${selected ? C.pri : hov && peek ? C.pri + "88" : tutGlow ? C.pri : C.bd + "88"}`,
    borderRadius: 12,
    boxShadow: selected
      ? `0 0 24px ${C.pri}44`
      : hov && peek
        ? `0 -8px 32px ${C.bg}ee`
        : `0 4px 16px ${C.bg}88`,
    cursor: !disabled && onSelect ? "pointer" : "default",
    userSelect: "none",
    transform: anim ? undefined : `translateY(${ty}px)`,
    transition: anim ? "none" : "all 0.25s cubic-bezier(.4,0,.2,1)",
    animationDelay: animDelay ? `${animDelay}s` : "0s",
    opacity: disabled ? 0.5 : 1,
    zIndex: tutGlow ? 820 : selected ? 20 : hov ? 10 : 1,
    ["--tut-color" as keyof CSSProperties]: C.pri,
  } as CSSProperties;

  const { cost: dispCost, reward: dispReward } = splitOnArrow(card.disp);
  const hasCost = dispCost.length > 0;

  return (
    <Tip tip={<CardTooltip card={card} zoneColors={zoneColors} />} wide style={{ flexShrink: 0 }}>
      <div
        data-testid={`card-${card.id}`}
        data-card-selected={selected ? "true" : "false"}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        className={`${animClass} ${tutClass}`.trim()}
        onClick={() => !disabled && onSelect && onSelect(card)}
        style={rootStyle}
      >
        {/* Layer 0: procedural art */}
        <div
          style={{
            position: "absolute",
            inset: 5,
            overflow: "hidden",
            borderRadius: 8,
            pointerEvents: "none",
          }}
        >
          <CardArt card={card} palette={C} zoneColors={zoneColors} />
        </div>

        {/* Layer 1: content */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Name bar */}
          <div
            style={{
              padding: "8px 10px 12px",
              background: `linear-gradient(180deg, ${C.bg}f0 0%, ${C.bg}cc 50%, ${C.bg}88 80%, transparent 100%)`,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 6,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                flex: 1,
                fontSize: fs(16),
                fontWeight: 700,
                color: C.pri5,
                lineHeight: 1.15,
                textShadow: `0 1px 6px ${C.bg}, 0 0 12px ${C.bg}`,
                minWidth: 0,
              }}
            >
              {card.name}
            </div>
            <Diamond value={card.rc} size={22} />
          </div>

          {/* Badge + zone strip row */}
          <div
            style={{
              padding: "0 10px 6px",
              background: `linear-gradient(180deg, ${C.bg}77 0%, transparent 100%)`,
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
              minHeight: 20,
            }}
          >
            <span
              style={{
                fontSize: fs(10),
                fontWeight: 700,
                color: isCrew ? card.accent : C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                background: isCrew ? card.accent + "22" : C.bd + "33",
                padding: "1px 5px",
                borderRadius: 3,
                whiteSpace: "nowrap",
                textShadow: `0 0 6px ${C.bg}`,
              }}
            >
              {isCrew ? "★ CREW" : "OPP"}
            </span>
            {isCrew && card.title && (
              <span
                style={{
                  fontSize: fs(11),
                  color: C.pri5,
                  lineHeight: 1.1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  textShadow: `0 0 6px ${C.bg}`,
                }}
              >
                {card.title}
              </span>
            )}
          </div>

          {/* Zone icons (left strip) */}
          <div
            style={{
              position: "absolute",
              left: 8,
              top: 66,
              display: "flex",
              flexDirection: "column",
              gap: 3,
              zIndex: 2,
            }}
          >
            {zones.map((z) => {
              const zc = zoneColors[z] || "#888";
              const Ic = ZONE_ICONS[z];
              const zoneName = ZONES.find((zn) => zn.id === z)?.name ?? z;
              return (
                <Tip key={z} tip={`Zone: ${zoneName}`}>
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 3,
                      fontSize: fs(11),
                      background: zc + "44",
                      border: `1px solid ${zc}77`,
                      color: zc,
                      lineHeight: 1,
                    }}
                  >
                    {Ic ? <Ic color={zc} size="13px" /> : "?"}
                  </div>
                </Tip>
              );
            })}
          </div>

          {/* Open art zone (middle) — spacer */}
          <div style={{ flex: 1, minHeight: 0 }} />

          {/* Dispatch bar */}
          <div
            style={{
              background: C.tn2 + "cc",
              backdropFilter: "blur(6px)",
              borderTop: `1px solid ${C.tn3}55`,
              padding: "5px 8px",
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
              minHeight: 30,
            }}
          >
            <span
              style={{
                fontSize: fs(10),
                fontWeight: 700,
                color: C.pri,
                letterSpacing: "0.08em",
                opacity: 0.85,
                flexShrink: 0,
              }}
            >
              DISP
            </span>
            {hasCost ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flex: 1,
                  minWidth: 0,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    background: COST_TINT,
                    padding: "1px 5px",
                    borderRadius: 3,
                    fontSize: fs(12),
                    fontWeight: 600,
                  }}
                >
                  <RenderGlyphs parts={dispCost} size="19px" />
                </span>
                <span style={{ color: C.muted, fontSize: "0.85em" }}>▸</span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    fontSize: fs(12),
                    fontWeight: 600,
                  }}
                >
                  <RenderGlyphs parts={dispReward} size="19px" />
                </span>
              </div>
            ) : (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  flex: 1,
                  minWidth: 0,
                  fontSize: fs(12),
                  fontWeight: 600,
                  flexWrap: "wrap",
                }}
              >
                <RenderGlyphs parts={dispReward} size="19px" />
              </span>
            )}
          </div>

          {/* Log bar */}
          <div
            style={{
              background: C.tn0 + "dd",
              backdropFilter: "blur(6px)",
              borderTop: `1px solid ${C.tn3}33`,
              padding: "5px 8px",
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexShrink: 0,
              minHeight: 30,
            }}
          >
            <span
              style={{
                fontSize: fs(10),
                fontWeight: 700,
                color: C.muted,
                letterSpacing: "0.08em",
                opacity: 0.75,
                flexShrink: 0,
              }}
            >
              LOG
            </span>
            {card.logE ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  flex: 1,
                  minWidth: 0,
                  fontSize: fs(12),
                  fontWeight: 600,
                  flexWrap: "wrap",
                }}
              >
                <RenderGlyphs parts={card.logE} size="19px" />
              </span>
            ) : (
              <span style={{ fontSize: fs(11), color: C.muted }}>—</span>
            )}
          </div>
        </div>
      </div>
    </Tip>
  );
}
