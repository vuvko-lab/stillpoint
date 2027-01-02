/**
 * Hale as an opponent with her next move over her shoulder: what she hits, in
 * the zone's own icon, and how many cycles are left.
 */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { HalePortrait } from "../molecules/HalePortrait";
import type { AuditorVariantProps } from "./AuditorNow";
import { CallOffButton } from "./CallOffButton";
import { GATE_RED } from "./GateBadge";
import { corner, DISPLAY, NUMERAL } from "./kits";
import { Panel } from "./Panel";

export function AuditorIntent({ headline, zone, lands, cycle, callOff }: AuditorVariantProps) {
  const C = usePalette();
  const zoneColor = useSettingsStore((s) => s.zoneColors[zone]);
  const Icon = ZONE_ICONS[zone];
  const left = lands - cycle;
  return (
    <section aria-label="Inspector Hale" style={{ width: 312 }}>
      <Panel tone={GATE_RED} size="m" strong style={{ display: "flex", gap: 10, padding: 9 }}>
        <HalePortrait mood="watching" color={C.err2} bg={C.bg} width={70} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ position: "relative", display: "flex", padding: 6, background: `${GATE_RED}44`, border: `2px solid ${GATE_RED}`, ...corner("s") }}>
              <Icon color={zoneColor} size={25} />
              <svg viewBox="0 0 41 41" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
                <path d="M4 37 L37 4" stroke={C.bg} strokeWidth={8} />
                <path d="M4 37 L37 4" stroke="#ff7a7a" strokeWidth={4} />
              </svg>
            </span>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: "18px", ...DISPLAY }}>{headline}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 9 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5, color: C.err2, fontSize: 12, fontWeight: 600, lineHeight: "13px" }}>
              <span style={{ ...NUMERAL, fontSize: 29 }}>{left}</span>
              <span>{left === 1 ? "cycle" : "cycles"}<br />left</span>
            </span>
            <CallOffButton cost={callOff} />
          </div>
        </div>
      </Panel>
    </section>
  );
}
