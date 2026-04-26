/**
 * Spatial board view — blueprint-style topographic render of Helene with
 * zones positioned by percentage. A repeating-linear-gradient grid + four
 * corner L-brackets frame the board as a technical drawing; the contour
 * PNG (pre-rendered from the raw NASA JPG) supplies the elevation lines.
 * Zone labels sit above the overlays; tutorial highlights raise their
 * target above the frame chrome.
 */

import type { HexColor } from "../../lib/colors";
import type { Card, GameState } from "../../lib/types";
import { ZONES } from "../../lib/game-data";
import { getZoneSlots, getDocksJobSlots } from "../../lib/game-logic";
import { INFLUENCE_CAP, GATED_SLOT_REQUIREMENTS } from "../../lib/game-config";
import { usePalette } from "../../stores/settings-store";
import type { TutHighlight } from "../../stores/ui-store";
import heleneContour from "../../assets/images/helene-contour.webp";
import { SlotNode } from "../molecules/SlotNode";
import { ZoneColorPicker } from "../molecules/ZoneColorPicker";
import { UntilSyncTracker } from "../molecules/UntilSyncTracker";
import { DeckBudget } from "../molecules/DeckBudget";
import { Tip } from "../atoms/Tip";
import { ZONE_ICONS } from "../atoms/icons";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";

const FRAME_COLOR = "rgba(80, 160, 230, 0.3)";
const GRID_MINOR = "rgba(60, 130, 200, 0.08)";
const GRID_MAJOR = "rgba(60, 130, 200, 0.05)";
const GRID_BG = `
  repeating-linear-gradient(0deg, ${GRID_MINOR} 0 1px, transparent 1px 40px),
  repeating-linear-gradient(90deg, ${GRID_MINOR} 0 1px, transparent 1px 40px),
  repeating-linear-gradient(0deg, ${GRID_MAJOR} 0 1px, transparent 1px 200px),
  repeating-linear-gradient(90deg, ${GRID_MAJOR} 0 1px, transparent 1px 200px)
`;

const CORNER_SIZE = 14;
const CORNER_WIDTH = 1.5;
const CORNER_INSET = 6;

function Corner({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const base = {
    position: "absolute" as const,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: FRAME_COLOR,
    borderStyle: "solid",
    pointerEvents: "none" as const,
    zIndex: 3,
  };
  if (position === "tl")
    return (
      <div
        style={{
          ...base,
          top: CORNER_INSET,
          left: CORNER_INSET,
          borderWidth: `${CORNER_WIDTH}px 0 0 ${CORNER_WIDTH}px`,
        }}
      />
    );
  if (position === "tr")
    return (
      <div
        style={{
          ...base,
          top: CORNER_INSET,
          right: CORNER_INSET,
          borderWidth: `${CORNER_WIDTH}px ${CORNER_WIDTH}px 0 0`,
        }}
      />
    );
  if (position === "bl")
    return (
      <div
        style={{
          ...base,
          bottom: CORNER_INSET,
          left: CORNER_INSET,
          borderWidth: `0 0 ${CORNER_WIDTH}px ${CORNER_WIDTH}px`,
        }}
      />
    );
  return (
    <div
      style={{
        ...base,
        bottom: CORNER_INSET,
        right: CORNER_INSET,
        borderWidth: `0 ${CORNER_WIDTH}px ${CORNER_WIDTH}px 0`,
      }}
    />
  );
}

interface ZonePos {
  x: number;
  y: number;
  label: string;
}

const ZONE_POS: Record<string, ZonePos> = {
  explore: { x: 10, y: 6, label: "EXPLORERS" },
  corp: { x: 60, y: 4, label: "CORPORATE" },
  local: { x: 4, y: 40, label: "LOCALS" },
  connect: { x: 36, y: 36, label: "CONNECTIONS" },
  market: { x: 30, y: 60, label: "OPEN MARKET" },
  shop: { x: 10, y: 70, label: "WORKSHOP" },
  docks: { x: 66, y: 36, label: "DOCKS" },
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
        background: "#0a172e",
        border: `1px solid ${FRAME_COLOR}`,
        minHeight: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          backgroundImage: `url(${heleneContour})`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          transform: "translateX(-5%) scale(2.0)",
          transformOrigin: "center",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: GRID_BG,
          pointerEvents: "none",
        }}
      />
      <Corner position="tl" />
      <Corner position="tr" />
      <Corner position="bl" />
      <Corner position="br" />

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
              padding: "5px 8px 6px",
              background: `${C.bg}aa`,
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              border: `1px solid ${zc}33`,
              borderLeft: `2px solid ${zc}`,
              borderRadius: 6,
              zIndex: hasTutTarget ? 815 : 2,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Tip tip={zone.tip}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: fs("sm"),
                    fontWeight: 700,
                    color: zc,
                    letterSpacing: "0.04em",
                    textShadow: `0 1px 4px ${C.bg}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {(() => {
                    const Ic = ZONE_ICONS[zone.id];
                    return Ic ? <Ic color={zc} size={iconSize("md")} /> : null;
                  })()}
                  {pos.label}
                </span>
              </Tip>
              {isFaction && (
                <div style={{ display: "flex", gap: 2, flexWrap: "wrap", maxWidth: 120 }}>
                  {Array.from({ length: INFLUENCE_CAP }, (_, p) => {
                    const gate = zone.fk ? (GATED_SLOT_REQUIREMENTS[zone.fk as keyof typeof GATED_SLOT_REQUIREMENTS] ?? 5) : 5;
                    return (
                      <div
                        key={p}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: p < infValue ? zc : C.bg + "88",
                          border: `1px solid ${p < infValue ? zc : C.bd + "66"}`,
                          transition: "all 0.3s",
                          marginRight: p === gate - 1 ? 3 : 0,
                        }}
                      />
                    );
                  })}
                </div>
              )}
              <ZoneColorPicker
                zoneId={zone.id}
                currentColor={zc}
                onChange={onColorChange}
              />
              {zone.id === "docks" && state.cycle > 0 && (
                <UntilSyncTracker cycle={state.cycle} size={12} />
              )}
            </div>
            {zone.id === "docks" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {getDocksJobSlots(state).map((group) => (
                  <div key={group.job.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ fontSize: fs("xs"), fontWeight: 700, color: zc }}>
                      {group.job.name}
                    </div>
                    <div
                      style={{
                        height: 3,
                        width: "100%",
                        background: "#00000033",
                        borderRadius: 1.5,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${(group.job.progress / group.job.target) * 100}%`,
                          background: zc,
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {group.slots.map((sl, j) => (
                        <SlotNode
                          key={`${group.job.id}-${j}`}
                          zone={zone}
                          slot={sl}
                          slotIdx={group.slotOffset + j}
                          tutTarget={
                            !!tutHighlight &&
                            tutHighlight.zoneId === zone.id &&
                            tutHighlight.slotIdx === group.slotOffset + j
                          }
                          state={state}
                          sel={sel}
                          zoneColor={zc}
                          onPlace={onPlace}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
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
                {zone.id === "corp" && <DeckBudget state={state} />}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
