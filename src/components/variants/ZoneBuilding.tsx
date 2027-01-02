/**
 * Zone as a building on Helene. A roofline drawn like the ships tells the
 * zones apart by outline, and the slots are its bays.
 */

import { usePalette } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { InfluenceMeter } from "./InfluenceMeter";
import { corner, DISPLAY, tint } from "./kits";
import type { ZoneVariantProps } from "./ZoneNow";

/** Rooflines on a 100 by 24 grid, standing on the bottom edge. */
const ROOFS: Record<string, { body: string; detail: string }> = {
  corp: { body: "M4 24 V14 H16 V5 H34 V14 H58 V9 H72 V24 Z", detail: "M25 5 V0 M20 9 H30 M62 13 H68" },
  shop: { body: "M3 24 V13 L15 6 V13 L27 6 V13 L39 6 V24 Z", detail: "M50 24 V3 H84 M50 9 L58 3 M78 3 V12 M75 12 H81" },
  market: { body: "M4 24 A16 15 0 0 1 36 24 Z M34 24 A11 10 0 0 1 56 24 Z", detail: "M20 9 V3 M14 3 H26 M45 14 V9" },
  docks: { body: "M6 24 V16 H24 V24 Z M76 24 V16 H94 V24 Z", detail: "M15 16 V3 H34 M85 16 V3 H66 M34 3 V9 M66 3 V9" },
  local: { body: "M4 24 V16 H14 V10 H24 V16 H34 V12 H46 V24 Z", detail: "M19 10 V6 M52 24 V18 H60 V24" },
  connect: { body: "M6 24 L14 12 H42 L50 24 Z", detail: "M28 12 V2 M20 6 L28 2 L36 6" },
  explore: { body: "M6 24 A14 14 0 0 1 34 24 Z", detail: "M20 10 L42 0 M36 3 L40 9 M50 24 V16 H58 V24" },
};

export function ZoneBuilding({ zone, color, children }: ZoneVariantProps) {
  const C = usePalette();
  const Icon = ZONE_ICONS[zone.id];
  const roof = ROOFS[zone.id] ?? ROOFS.corp;
  return (
    <section aria-label={zone.label} style={{ position: "relative", width: "max-content", paddingTop: 25 }}>
      <svg viewBox="0 0 100 24" width={112} height={27} aria-hidden style={{ position: "absolute", top: 0, left: 6, overflow: "visible" }}>
        <path d={roof.body} fill="#10143f" stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
        <path d={roof.detail} fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      </svg>
      <div style={{ position: "relative", border: `2px solid ${color}`, background: `linear-gradient(${tint(color, 22)}, ${tint(color, 7)}), ${C.bg}f2`, padding: "4px 8px 8px", ...corner("s"), borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, height: 23, marginBottom: 4, color, fontSize: 15, fontWeight: 700, ...DISPLAY }}>
          <Icon color={color} size={19} /> {zone.label}
          {zone.influence && <span style={{ marginLeft: "auto", paddingLeft: 12 }}><InfluenceMeter {...zone.influence} color={color} /></span>}
        </div>
        <div style={{ display: "flex", gap: 6 }}>{children}</div>
      </div>
    </section>
  );
}
