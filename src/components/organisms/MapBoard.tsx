/**
 * Spatial board view — the Helene backdrop with zones positioned by
 * percentage. Each zone shows a color-coded label, optional faction pip
 * strip, a color picker, and a row of slot nodes. Tutorial highlights
 * raise the targeted zone above the dim overlay.
 */

import type { HexColor } from "../../lib/colors";
import type { Card, GameState } from "../../lib/types";
import { ZONES } from "../../lib/game-data";
import { getZoneSlots } from "../../lib/game-logic";
import { usePalette } from "../../stores/settings-store";
import type { TutHighlight } from "../../stores/ui-store";
import { HELENE_BG } from "../../assets/helene-bg";
import { SlotNode } from "../molecules/SlotNode";
import { ZoneColorPicker } from "../molecules/ZoneColorPicker";
import { ZONE_ICONS } from "../atoms/icons";

interface ZonePos {
  x: number;
  y: number;
  label: string;
}

const ZONE_POS: Record<string, ZonePos> = {
  explore: { x: 10, y: 6, label: "EXPLORERS" },
  corp: { x: 70, y: 4, label: "CORPORATE" },
  local: { x: 4, y: 40, label: "LOCALS" },
  connect: { x: 36, y: 36, label: "CONNECTIONS" },
  market: { x: 66, y: 36, label: "OPEN MARKET" },
  shop: { x: 10, y: 70, label: "WORKSHOP" },
  docks: { x: 40, y: 70, label: "DOCKS" },
};

interface MapBoardProps {
  state: GameState;
  sel: Card | null;
  onPlace: (zoneId: string, slotIdx: number) => void;
  zoneColors: Record<string, HexColor | string>;
  onColorChange: (zoneId: string, color: HexColor) => void;
  tutHighlight: TutHighlight | null;
}

export function MapBoard({
  state,
  sel,
  onPlace,
  zoneColors,
  onColorChange,
  tutHighlight,
}: MapBoardProps) {
  const C = usePalette();
  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        borderRadius: 10,
        overflow: "hidden",
        backgroundImage: `url(${HELENE_BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${C.bg}dd 0%, ${C.bg}aa 30%, ${C.bg}99 60%, ${C.bg}bb 100%)`,
          mixBlendMode: "normal",
        }}
      />
      {/* Asymmetric darken over Helene's lit upper-right surface so the
          Corporate zone labels/slots stay legible. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 82% 18%, ${C.bg}ee 0%, ${C.bg}bb 20%, ${C.bg}66 38%, transparent 55%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.04,
          backgroundImage: `radial-gradient(${C.pri} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      {ZONES.map((zone) => {
        const pos = ZONE_POS[zone.id];
        if (!pos) return null;
        const zc = zoneColors[zone.id] || "#888";
        const isFaction = zone.type === "faction";
        const hasTutTarget = !!tutHighlight && tutHighlight.zoneId === zone.id;
        const infValue = isFaction && zone.fk ? state[zone.fk] : 0;

        return (
          <div
            key={zone.id}
            style={{
              position: "absolute",
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              zIndex: hasTutTarget ? 815 : 2,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  color: zc,
                  letterSpacing: "0.04em",
                  textShadow: `0 1px 4px ${C.bg}`,
                  whiteSpace: "nowrap",
                }}
              >
                {(() => {
                  const Ic = ZONE_ICONS[zone.id];
                  return Ic ? <Ic color={zc} size="14px" /> : null;
                })()}
                {pos.label}
              </span>
              {isFaction && (
                <div style={{ display: "flex", gap: 3 }}>
                  {[0, 1, 2, 3, 4].map((p) => (
                    <div
                      key={p}
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: p < infValue ? zc : C.bg + "88",
                        border: `1.5px solid ${p < infValue ? zc : C.bd + "66"}`,
                        transition: "all 0.3s",
                      }}
                    />
                  ))}
                </div>
              )}
              <ZoneColorPicker
                zoneId={zone.id}
                currentColor={zc}
                onChange={onColorChange}
              />
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {getZoneSlots(state, zone).map((sl, i) => (
                <SlotNode
                  key={i}
                  zone={zone}
                  slot={sl}
                  slotIdx={i}
                  tutTarget={
                    !!tutHighlight &&
                    tutHighlight.zoneId === zone.id &&
                    tutHighlight.slotIdx === i
                  }
                  state={state}
                  sel={sel}
                  zoneColor={zc}
                  onPlace={onPlace}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
