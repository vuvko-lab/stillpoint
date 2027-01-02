/**
 * Hale on the calendar. The five cycles, where you are, where she strikes and
 * when the ship leaves, all on one line.
 */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { HalePortrait } from "../molecules/HalePortrait";
import type { AuditorVariantProps } from "./AuditorNow";
import { CallOffButton } from "./CallOffButton";
import { GATE_RED } from "./GateBadge";
import { DISPLAY, NUMERAL, tint } from "./kits";
import { Panel } from "./Panel";

export function AuditorTimeline({ headline, zone, lands, cycle, cycles, callOff }: AuditorVariantProps) {
  const C = usePalette();
  const zoneColor = useSettingsStore((s) => s.zoneColors[zone]);
  const Icon = ZONE_ICONS[zone];
  return (
    <section aria-label="Inspector Hale" style={{ width: 312 }}>
      <Panel tone={GATE_RED} size="m" style={{ padding: "6px 9px 8px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 9 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 700, ...DISPLAY }}>
            <Icon color={zoneColor} size={19} /> {headline}
          </span>
          <CallOffButton cost={callOff} />
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {Array.from({ length: cycles }, (_, i) => {
            const n = i + 1;
            const strike = n === lands;
            const now = n === cycle;
            const done = n < cycle;
            return (
              <div key={n} style={{ display: "flex", flex: strike ? 1.5 : 1, flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: 49, boxSizing: "border-box", paddingBottom: 5, position: "relative", border: `2px solid ${strike ? GATE_RED : now ? C.pri : tint(C.pri, 22)}`, background: strike ? `${GATE_RED}33` : now ? tint(C.pri, 22) : "transparent", opacity: done ? 0.45 : 1 }}>
                {strike && (
                  <span style={{ position: "absolute", top: -7 }}>
                    <HalePortrait mood="pleased" color={C.err2} bg={C.bg} width={27} />
                  </span>
                )}
                {!strike && <span style={{ ...NUMERAL, fontSize: 20, color: now ? C.pri5 : C.pri3 }}>{n}</span>}
                <span style={{ fontSize: 11, fontWeight: 600, lineHeight: "15px", color: strike ? C.err2 : C.pri3 }}>
                  {strike ? `Cycle ${n}` : now ? "Now" : n === cycles ? "Audit" : done ? "Done" : "\u00a0"}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
    </section>
  );
}
