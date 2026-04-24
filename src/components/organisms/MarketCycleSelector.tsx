/**
 * Market cycle selector: displays market cards in the same grid style
 * as PileOverlay, with click handlers to select which card to refresh.
 * Reuses CardComp's built-in onSelect handler and applies zone colors
 * from settings for proper card art and icon tinting.
 */

import type { Card } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CardComp } from "../molecules/CardComp";
import { fs } from "../../lib/fs";

interface MarketCycleSelectorProps {
  cards: Card[];
  onSelect: (cardIndex: number) => void;
  onCancel: () => void;
}

export function MarketCycleSelector({
  cards,
  onSelect,
  onCancel,
}: MarketCycleSelectorProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((x) => x.zoneColors);

  return (
    <div
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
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
            Market Cycle: Select Card to Refresh ({cards.length})
          </span>
          <button
            onClick={onCancel}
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
                <CardComp
                  key={c.id + "-market-cycle-" + i}
                  card={c}
                  zoneColors={zoneColors}
                  onSelect={() => onSelect(i)}
                  data-testid={`market-cycle-card-${i}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
