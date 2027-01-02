/**
 * Zone as a lit sign over its slots. The name is a solid block of the zone's
 * colour and there is no box, so Helene shows through between the slots.
 */

import { usePalette } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { InfluenceMeter } from "./InfluenceMeter";
import { corner, DISPLAY, tint } from "./kits";
import type { ZoneVariantProps } from "./ZoneNow";

export function ZoneSignboard({ zone, color, children }: ZoneVariantProps) {
  const C = usePalette();
  const Icon = ZONE_ICONS[zone.id];
  return (
    <section aria-label={zone.label} style={{ width: "max-content" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 7, borderBottom: `2px solid ${color}` }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, height: 26, padding: "0 12px 0 8px", background: color, color: C.bg, fontSize: 15, fontWeight: 700, ...DISPLAY, ...corner("s"), borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
          <Icon color={C.bg} size={19} /> {zone.label}
        </span>
        {zone.influence && (
          <span style={{ display: "flex", alignItems: "center", height: 26, padding: "0 10px", background: `linear-gradient(90deg, ${C.bg}e6 70%, ${tint(C.bg, 0)})` }}>
            <InfluenceMeter {...zone.influence} color={color} />
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 8 }}>{children}</div>
    </section>
  );
}
