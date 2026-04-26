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
import { usePalette, DEFAULT_ZONE_COLORS } from "../../stores/settings-store";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { CardArt } from "../atoms/CardArt";
import { IconPin, ZONE_ICONS } from "../atoms/icons";
import { ZONES } from "../../lib/game-data";
import { CardTooltip } from "./CardTooltip";

export const CARD_W = 200;
export const CARD_H = 280;
export const PEEK_HIDE = 80;

// (Note: COST_TINT is computed per-component now, not a constant)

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
  // Icon strip shows only declared zones (none for unplaceable cards).
  const zones = card.zones;
  // Tint/color borrows the workshop palette for zoneless cards so the
  // generated art still has a hue. Placement is still gated by `zones`.
  const tintZone = zones[0] ?? "shop";
  const [hov, setHov] = useState(false);

  // Build zone colors with defaults for any missing zones
  const zoneColors = useMemo(() => {
    // Merge provided colors with defaults (provided colors take precedence)
    return { ...DEFAULT_ZONE_COLORS, ...zoneColorsProp };
  }, [zoneColorsProp]);

  const primaryZc = zoneColors[tintZone] ?? zoneColors.shop ?? DEFAULT_ZONE_COLORS.shop;
  const shopColor = zoneColors.shop ?? DEFAULT_ZONE_COLORS.shop;
  const docksColor = zoneColors.docks ?? DEFAULT_ZONE_COLORS.docks;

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

  const interactive = !disabled && !!onSelect;
  const activate = () => interactive && onSelect!(card);

  return (
    <Tip tip={<CardTooltip card={card} zoneColors={zoneColors} />} wide style={{ flexShrink: 0 }}>
      <div
        data-testid={`card-${card.id}`}
        data-card-selected={selected ? "true" : "false"}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : -1}
        aria-pressed={interactive ? selected : undefined}
        aria-disabled={disabled || undefined}
        aria-label={`${card.name}${card.title ? `, ${card.title}` : ""}, ${isCrew ? "crew" : "opportunity"}${selected ? ", selected" : ""}`}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        className={`${animClass} ${tutClass}`.trim()}
        onClick={activate}
        onKeyDown={(e) => {
          if (!interactive) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        }}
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
              background: isCrew
                ? `linear-gradient(to bottom, ${shopColor}cc 0%, ${shopColor}88 40%, ${shopColor}44 70%, transparent 100%)`
                : "transparent",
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
                fontSize: fs("md"),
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

          {/* Middle area: zone strip + badge row */}
          <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
            {/* Zone strip — left column */}
            <div
              style={{
                width: 28,
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
                padding: "4px 0 4px 5px",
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
                        fontSize: fs("xs"),
                        background: zc + "44",
                        border: `1px solid ${zc}77`,
                        color: zc,
                        lineHeight: 1,
                        boxShadow: `0 1px 4px ${C.bg}88`,
                      }}
                    >
                      {Ic ? <Ic color={zc} size={iconSize("sm")} /> : "?"}
                    </div>
                  </Tip>
                );
              })}
            </div>

            {/* Badge + title area */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "2px 8px 0 2px",
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: fs("xs"),
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    padding: "2px 6px",
                    borderRadius: 3,
                    background: isCrew ? docksColor + "55" : C.warn1 + "44",
                    color: isCrew ? docksColor : C.warn1,
                    border: `1px solid ${isCrew ? docksColor + "77" : C.warn1 + "55"}`,
                    boxShadow: `0 1px 4px ${C.bg}88`,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    lineHeight: 1,
                  }}
                >
                  {isCrew ? (
                    <>
                      <IconPin color={docksColor} size="0.9em" />
                      CREW
                    </>
                  ) : (
                    "OPP"
                  )}
                </span>
              </div>
              {isCrew && card.title && (
                <div
                  style={{
                    fontSize: fs("xs"),
                    color: C.pri3,
                    textShadow: `0 1px 2px ${C.bg}, 0 0 6px ${C.bg}cc`,
                    padding: "2px 8px 0 2px",
                  }}
                >
                  {card.title}
                </div>
              )}
              <div style={{ flex: 1 }} />
            </div>
          </div>

          {/* Open art zone (middle) — spacer */}
          <div style={{ flex: 1, minHeight: 0 }} />

          {/* Dispatch bar */}
          <div
            style={{
              background: `linear-gradient(to bottom, ${C.tn2}cc, ${C.tn2}ee)`,
              backdropFilter: "blur(6px)",
              borderTop: `1px solid ${primaryZc}22`,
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
                fontSize: fs("xs"),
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
                    background: (zoneColors.market ?? DEFAULT_ZONE_COLORS.market) + "22",
                    padding: "1px 5px",
                    borderRadius: 3,
                    fontSize: fs("sm"),
                    fontWeight: 600,
                  }}
                >
                  <RenderGlyphs parts={dispCost} size={iconSize("md")} />
                </span>
                <svg viewBox="0 0 10 14" width="8" height="12" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <path d="M2 1 L8 7 L2 13" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    fontSize: fs("sm"),
                    fontWeight: 600,
                  }}
                >
                  <RenderGlyphs parts={dispReward} size={iconSize("md")} />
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
                  fontSize: fs("sm"),
                  fontWeight: 600,
                  flexWrap: "wrap",
                }}
              >
                <RenderGlyphs parts={dispReward} size={iconSize("md")} />
              </span>
            )}
          </div>

          {/* Log bar */}
          <div
            style={{
              background: `linear-gradient(to bottom, ${C.tn0}dd, ${C.tn0}f0)`,
              backdropFilter: "blur(6px)",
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
                fontSize: fs("xs"),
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
                  fontSize: fs("sm"),
                  fontWeight: 600,
                  flexWrap: "wrap",
                }}
              >
                <RenderGlyphs parts={card.logE} size={iconSize("md")} />
              </span>
            ) : (
              <span style={{ fontSize: fs("xs"), color: C.muted }}>—</span>
            )}
          </div>
        </div>
      </div>
    </Tip>
  );
}
