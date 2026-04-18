/**
 * Card primitive (D:I-inspired, fixed 168×240). Three vertical bands:
 * header (name + overhead diamond), dispatch effect, log effect. Peek
 * mode tucks the bottom 80px below the hand; hover raises it.
 *
 * `anim` selects the playback animation class:
 *   - "deal" — card slides up from below (new hand)
 *   - "dispatch" — card pulses and fades on placement
 *   - "log" — brightness flash on log phase
 */

import { useState } from "react";
import type { CSSProperties } from "react";
import { C } from "../../lib/colors";
import type { HexColor } from "../../lib/colors";
import type { Card } from "../../lib/types";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";

export const CARD_W = 168;
export const CARD_H = 240;
export const PEEK_HIDE = 80;
const BAR_H = 58;

const ZONE_ICONS: Record<string, string> = {
  corp: "🏛",
  local: "👥",
  explore: "🔭",
  market: "🏪",
  connect: "🤝",
  shop: "⚒",
  docks: "⚓",
};

export type CardAnim = "" | "deal" | "dispatch" | "log";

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
  zoneColors = {},
  peek = false,
  anim = "",
  animDelay = 0,
  tutGlow = false,
}: CardCompProps) {
  const isCrew = card.type === "CREW";
  const zones = [...card.zones];
  if (!zones.includes("docks")) zones.push("docks");
  const [hov, setHov] = useState(false);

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
          : "";
  const tutClass = tutGlow ? "tut-glow" : "";

  const rootStyle: CSSProperties = {
    width: CARD_W,
    height: CARD_H,
    display: "flex",
    flexDirection: "column",
    background: C.bg2,
    overflow: "hidden",
    border: `2px solid ${selected ? C.pri : hov && peek ? C.pri + "88" : tutGlow ? C.pri : C.bd + "88"}`,
    borderRadius: 10,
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
    position: "relative",
    ["--tut-color" as keyof CSSProperties]: C.pri,
  } as CSSProperties;

  return (
    <Tip tip={peek ? undefined : card.tip} style={{ flexShrink: 0 }}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        className={`${animClass} ${tutClass}`.trim()}
        onClick={() => !disabled && onSelect && onSelect(card)}
        style={rootStyle}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 6,
            padding: "8px 8px 0 10px",
            flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: C.pri5,
                lineHeight: 1.15,
              }}
            >
              {card.name}
            </div>
          </div>
          <Diamond value={card.oh} size={22} />
        </div>

        <div style={{ display: "flex", flex: 1, marginTop: 3, minHeight: 0 }}>
          <div
            style={{
              width: 24,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              padding: "2px 0 4px 3px",
            }}
          >
            {zones.map((z) => {
              const zc = zoneColors[z] || "#888";
              const icon = ZONE_ICONS[z] || "?";
              return (
                <Tip key={z} tip={`Zone: ${z}`}>
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 3,
                      fontSize: 10,
                      background: zc + "22",
                      border: `1px solid ${zc}55`,
                      color: zc,
                      lineHeight: 1,
                    }}
                  >
                    {icon}
                  </div>
                </Tip>
              );
            })}
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "0 6px 4px 2px",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: isCrew ? card.accent : C.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  background: isCrew ? card.accent + "18" : C.bd + "22",
                  padding: "1px 5px",
                  borderRadius: 3,
                  whiteSpace: "nowrap",
                }}
              >
                {isCrew ? "★ CREW" : "OPP"}
              </span>
              {card.title && (
                <span
                  style={{
                    fontSize: 10,
                    color: C.muted,
                    lineHeight: 1.1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {card.title}
                </span>
              )}
            </div>
            <div
              style={{
                background: C.tn2,
                padding: "5px 7px",
                borderTop: `1px solid ${C.tn3}55`,
                height: BAR_H,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: C.pri,
                  letterSpacing: "0.08em",
                  marginBottom: 1,
                  opacity: 0.8,
                  flexShrink: 0,
                }}
              >
                DISPATCH
              </div>
              <div
                style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4 }}
              >
                <RenderGlyphs parts={card.disp} />
              </div>
            </div>
            <div
              style={{
                background: C.tn0,
                padding: "5px 7px",
                borderTop: `1px solid ${C.tn3}33`,
                borderRadius: "0 0 8px 0",
                height: BAR_H,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: C.muted,
                  letterSpacing: "0.08em",
                  marginBottom: 1,
                  opacity: 0.7,
                }}
              >
                LOG
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  flexWrap: "wrap",
                }}
              >
                {card.logE && (
                  <span style={{ fontSize: 11, fontWeight: 600 }}>
                    <RenderGlyphs parts={card.logE} />
                  </span>
                )}
                {card.logReq > 0 && (
                  <span
                    style={{ display: "inline-flex", alignItems: "center", gap: 3 }}
                  >
                    {card.logE && (
                      <span style={{ color: C.tn3 }}>·</span>
                    )}
                    <Diamond value={card.logReq} size={16} />
                  </span>
                )}
                {!card.logE && card.logReq === 0 && (
                  <span style={{ fontSize: 11, color: C.muted }}>—</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tip>
  );
}
