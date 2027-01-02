/** Zone as in the prototype: a box with a coloured edge and influence dots. */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { corner } from "./kits";
import type { ZoneSample } from "./sample";

export interface ZoneVariantProps {
  zone: ZoneSample;
  color: string;
  /** The slots, in any slot variant. */
  children: ReactNode;
}

const DOTS = 20;

export function ZoneNow({ zone, color, children }: ZoneVariantProps) {
  const C = usePalette();
  const Icon = ZONE_ICONS[zone.id];
  return (
    <section aria-label={zone.label} style={{ width: "max-content", padding: "4px 8px 7px", background: `${C.bg}bb`, border: `1px solid ${color}33`, borderLeft: `2px solid ${color}`, ...corner("m") }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, color, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        <Icon color={color} size={19} /> {zone.label}
        {zone.influence && (
          <span style={{ display: "flex", flexWrap: "wrap", gap: 2, maxWidth: 120 }}>
            {Array.from({ length: DOTS }, (_, i) => (
              <span key={i} style={{ width: 4, height: 4, borderRadius: 4, border: `1px solid ${i < zone.influence!.value ? color : C.bd}`, background: i < zone.influence!.value ? color : undefined }} />
            ))}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 6 }}>{children}</div>
    </section>
  );
}
