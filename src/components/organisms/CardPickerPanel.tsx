/**
 * Multi-select card picker. Used by any pendingDispatch flow where the
 * player chooses one or more cards (discard, cycle, burn, …). The
 * effect's glyph row is shown at the top so the player remembers what
 * they're spending the picks on.
 *
 * The panel can be minimised to a collapsed bar at the bottom of the
 * screen so the player can peek at the board / hand without losing
 * their selection.
 */

import { useState } from "react";
import type { HexColor } from "../../lib/colors";
import type { Card, GlyphPart } from "../../lib/types";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import { usePalette } from "../../stores/settings-store";
import { CardComp } from "../molecules/CardComp";
import { RenderGlyphs } from "../atoms/RenderGlyphs";

interface CardPickerPanelProps {
  title: string;
  /** Effect glyph row shown at the top (e.g. "Z Choose card to discard"). */
  effect?: GlyphPart[];
  cards: Card[];
  zoneColors?: Record<string, HexColor>;
  /** Maximum number of cards the player can select. Defaults to 1. */
  maxSelect?: number;
  /** Minimum cards required before Confirm enables. Defaults to 1. */
  minSelect?: number;
  /**
   * When `true`, single-select (`maxSelect === 1`) confirms on click
   * instead of waiting for a Confirm button. Defaults to `true`.
   */
  instantOnSingle?: boolean;
  onConfirm: (cards: Card[]) => void;
  /** Optional cancel hook — currently unused since the panel is modal. */
  onCancel?: () => void;
  zIndex?: number;
}

export function CardPickerPanel({
  title,
  effect,
  cards,
  zoneColors = {},
  maxSelect = 1,
  minSelect = 1,
  instantOnSingle = true,
  onConfirm,
  zIndex = 1050,
}: CardPickerPanelProps) {
  const C = usePalette();
  const [selected, setSelected] = useState<string[]>([]);
  const [minimized, setMinimized] = useState(false);
  const isSingle = maxSelect === 1 && minSelect <= 1;

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= maxSelect) {
        // Replace the oldest selection so the user can keep clicking.
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const submit = (ids: string[]) => {
    const picked = ids
      .map((id) => cards.find((c) => c.id === id))
      .filter((c): c is Card => !!c);
    if (picked.length < minSelect) return;
    onConfirm(picked);
  };

  const onCardClick = (c: Card) => {
    if (isSingle && instantOnSingle) {
      submit([c.id]);
      return;
    }
    toggle(c.id);
  };

  const canConfirm = selected.length >= minSelect;

  // ── Minimised: compact chip in place, no fullscreen backdrop ──────────
  if (minimized) {
    return (
      <div
        style={{
          position: "fixed",
          top: 60,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex,
          background: C.bg1 + "f4",
          border: `1px solid ${C.pri}55`,
          borderRadius: 8,
          backdropFilter: "blur(6px)",
          padding: "6px 12px",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          boxShadow: `0 8px 24px ${C.bg}cc`,
          pointerEvents: "auto",
        }}
      >
        <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
          {title}
        </span>
        {effect && effect.length > 0 && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <RenderGlyphs parts={effect} size={iconSize("md")} />
          </span>
        )}
        <span style={{ fontSize: fs("xs"), color: C.muted }}>
          {selected.length}/{maxSelect}
        </span>
        <button onClick={() => setMinimized(false)} style={btnStyle(C.pri, C)}>
          Expand
        </button>
      </div>
    );
  }

  // ── Full panel ─────────────────────────────────────────────────────────
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex,
        background: "rgba(3,2,48,0.88)",
        backdropFilter: "blur(4px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          background: C.bg1,
          border: `1px solid ${C.bd}`,
          borderRadius: 12,
          padding: "16px 20px",
          maxWidth: 960,
          width: "100%",
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
            gap: 12,
          }}
        >
          <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
            {title}
          </span>
          <button
            onClick={() => setMinimized(true)}
            title="Minimise — peek at the board"
            style={btnStyle(C.muted, C)}
          >
            –
          </button>
        </div>

        {/* Effect glyph row */}
        {effect && effect.length > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 10px",
              marginBottom: 12,
              background: C.tn2 + "aa",
              border: `1px solid ${C.bd}55`,
              borderRadius: 8,
              fontSize: fs("base"),
              fontWeight: 600,
              color: C.pri5,
            }}
          >
            <RenderGlyphs parts={effect} size={iconSize("md")} />
          </div>
        )}

        {/* Card grid */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          {cards.length === 0 ? (
            <div
              style={{
                color: C.muted,
                fontSize: fs("base"),
                textAlign: "center",
                padding: 24,
              }}
            >
              No eligible cards
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                justifyContent: "center",
                padding: "4px 0",
              }}
            >
              {cards.map((c, i) => {
                const isSelected = selected.includes(c.id);
                return (
                  <div
                    key={c.id + "-pick-" + i}
                    onClick={() => onCardClick(c)}
                    style={{
                      cursor: "pointer",
                      borderRadius: 10,
                      outline: `2px solid ${isSelected ? "#fff" : "transparent"}`,
                      transition: "outline-color 0.15s, transform 0.1s",
                      transform: isSelected ? "translateY(-2px)" : undefined,
                    }}
                  >
                    <CardComp card={c} zoneColors={zoneColors} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Confirm row (multi-select only) */}
        {!isSingle && (
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
              alignItems: "center",
              marginTop: 12,
              paddingTop: 10,
              borderTop: `1px solid ${C.bd}33`,
            }}
          >
            <span style={{ fontSize: fs("sm"), color: C.muted }}>
              {selected.length}/{maxSelect} picked
              {minSelect > 1 ? ` · need ${minSelect}+` : ""}
            </span>
            <button
              onClick={() => submit(selected)}
              disabled={!canConfirm}
              style={{
                ...btnStyle(canConfirm ? C.pri : C.muted, C),
                cursor: canConfirm ? "pointer" : "default",
                opacity: canConfirm ? 1 : 0.5,
              }}
            >
              Confirm
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Shared "tinted button" style — bg2 surface, accent-tinted border,
 * accent text. Reused by SyncScreen so the wizard buttons match.
 */
export function panelBtnStyle(
  color: string,
  C: ReturnType<typeof usePalette>,
) {
  return {
    padding: "5px 12px",
    borderRadius: 6,
    fontSize: fs("sm"),
    fontWeight: 700,
    fontFamily: "inherit",
    cursor: "pointer",
    background: C.bg2,
    border: `1px solid ${color}55`,
    color,
    transition: "all 0.15s",
  } as const;
}

const btnStyle = panelBtnStyle;
