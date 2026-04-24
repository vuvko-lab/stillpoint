/**
 * Full-screen modal for viewing any card pile (draw, discard, full deck).
 * Click outside or the ✕ to close. Cards are rendered at full size with
 * no interactions attached.
 */

import type { HexColor } from "../../lib/colors";
import type { Card } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { CardComp } from "../molecules/CardComp";
import { fs } from "../../lib/fs";

interface PileOverlayProps {
  title: string;
  cards: Card[];
  onClose: () => void;
  zoneColors?: Record<string, HexColor>;
  onSelect?: (card: Card) => void;
  zIndex?: number;
}

export function PileOverlay({
  title,
  cards,
  onClose,
  zoneColors = {},
  onSelect,
  zIndex = 1000,
}: PileOverlayProps) {
  const C = usePalette();
  return (
    <div
      onClick={onClose}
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
        cursor: "pointer",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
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
          cursor: "default",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
            {title} ({cards.length})
          </span>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: C.muted,
              fontSize: fs("lg"),
              cursor: "pointer",
              fontFamily: "inherit",
              padding: "4px 8px",
            }}
          >
            ✕
          </button>
        </div>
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
              Empty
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
              {cards.map((c, i) => (
                <div
                  key={c.id + "-pile-" + i}
                  onClick={onSelect ? (e) => { e.stopPropagation(); onSelect(c); } : undefined}
                  style={{
                    cursor: onSelect ? "pointer" : "default",
                    borderRadius: 10,
                    outline: onSelect ? `2px solid transparent` : undefined,
                    transition: "outline-color 0.15s",
                  }}
                  onMouseEnter={onSelect ? (e) => { (e.currentTarget as HTMLDivElement).style.outlineColor = C.pri; } : undefined}
                  onMouseLeave={onSelect ? (e) => { (e.currentTarget as HTMLDivElement).style.outlineColor = "transparent"; } : undefined}
                >
                  <CardComp
                    card={c}
                    zoneColors={zoneColors}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
