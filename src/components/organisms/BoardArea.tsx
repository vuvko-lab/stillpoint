/**
 * Map / list switch for the zone board plus the RightPanel. Reads the
 * `boardView` UI flag internally so the orchestrator only has to hand
 * in game state, game actions, and zone color settings.
 */

import type { HexColor } from "../../lib/colors";
import { ZONES } from "../../lib/game-data";
import type { GameState } from "../../lib/types";
import { useUIStore } from "../../stores/ui-store";
import type { TutHighlight } from "../../stores/ui-store";
import { MapBoard } from "./MapBoard";
import { ZonePanel } from "./ZonePanel";
import { RightPanel } from "./RightPanel";

const LIST_GROUPS: readonly (readonly string[])[] = [
  ["corp", "local", "explore"],
  ["market", "connect", "shop"],
  ["docks"],
];

interface BoardAreaProps {
  state: GameState;
  canBuy: boolean;
  resetVersion: number;
  zoneColors: Record<string, HexColor>;
  tutHighlight: TutHighlight | null;
  onPlace: (zoneId: string, slotIdx: number) => void;
  onColorChange: (id: string, color: HexColor) => void;
  onOpenMarket: () => void;
  onDock: () => void;
  onFaction: (key: "corp" | "local" | "explorer") => void;
}

export function BoardArea({
  state: s,
  canBuy,
  resetVersion,
  zoneColors,
  tutHighlight,
  onPlace,
  onColorChange,
  onOpenMarket,
  onDock,
  onFaction,
}: BoardAreaProps) {
  const boardView = useUIStore((x) => x.boardView);

  return (
    <div
      style={{
        display: "flex",
        gap: 6,
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
        position: "relative",
      }}
    >
      {boardView === "map" ? (
        <MapBoard
          key={resetVersion}
          state={s}
          sel={s.sel}
          onPlace={onPlace}
          zoneColors={zoneColors}
          onColorChange={onColorChange}
          tutHighlight={tutHighlight}
        />
      ) : (
        // List view: keep the rightmost zone column out from under the
        // absolute RightPanel overlay (220px wide).
        <div
          style={{
            display: "flex",
            gap: 6,
            flex: 1,
            minHeight: 0,
            marginRight: 226,
          }}
        >
          {LIST_GROUPS.map((group, gi) => (
            <div
              key={gi}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 5,
                flex: 1,
                minWidth: gi === 0 ? 190 : 170,
                overflowY: "auto",
              }}
            >
              {group.map((zid) => {
                const zone = ZONES.find((x) => x.id === zid);
                if (!zone) return null;
                return (
                  <ZonePanel
                    key={zid}
                    zone={zone}
                    state={s}
                    sel={s.sel}
                    onPlace={onPlace}
                    zoneColor={zoneColors[zid]}
                    onColorChange={onColorChange}
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}

      <RightPanel
        state={s}
        canBuy={canBuy}
        onOpenMarket={onOpenMarket}
        onDock={onDock}
        onFaction={onFaction}
      />
    </div>
  );
}
