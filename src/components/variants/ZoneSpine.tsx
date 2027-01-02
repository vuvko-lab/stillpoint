/**
 * Zone with a solid spine: a large icon you can find from across the board,
 * and for factions the spine fills up as influence grows.
 */

import type { CSSProperties } from "react";
import { usePalette } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { DISPLAY, NUMERAL, tint } from "./kits";
import { Panel } from "./Panel";
import type { ZoneVariantProps } from "./ZoneNow";

export function ZoneSpine({ zone, color, children }: ZoneVariantProps) {
  const C = usePalette();
  const Icon = ZONE_ICONS[zone.id];
  const { influence } = zone;
  const filled = influence ? (influence.value / influence.next) * 100 : 100;
  return (
    <section aria-label={zone.label} style={{ width: "max-content" }}>
      <Panel tone={color} size="m" style={{ display: "flex" }}>
        <div
          role={influence ? "img" : undefined}
          aria-label={influence ? `Influence ${influence.value}, next slot opens at ${influence.next}` : undefined}
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: influence ? "space-between" : "center",
            width: 34,
            padding: "6px 0",
            boxSizing: "border-box",
            borderRadius: "calc(var(--v-r-m) - 2px) 0 0 calc(var(--v-r-m) - 2px)",
            cornerShape: "var(--v-corner)",
            background: `linear-gradient(0deg, ${color} ${filled}%, ${tint(color, 28)} ${filled}%), ${C.bg}`,
          } as CSSProperties}
        >
          <Icon color={influence && filled < 75 ? C.pri5 : C.bg} size={25} />
          {influence && (
            <span style={{ color: C.bg, fontSize: 14, ...NUMERAL, letterSpacing: 0 }}>
              {influence.value}/{influence.next}
            </span>
          )}
        </div>
        <div style={{ padding: "1px 7px 8px" }}>
          <div style={{ height: 22, color, fontSize: 15, fontWeight: 700, lineHeight: "22px", ...DISPLAY }}>{zone.label}</div>
          <div style={{ display: "flex", gap: 6, paddingTop: 1 }}>{children}</div>
        </div>
      </Panel>
    </section>
  );
}
