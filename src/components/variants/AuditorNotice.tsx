/**
 * Hale as paperwork. A stamped corporate form pinned over the zone it will
 * close: the only light thing on the board, because it isn't the station's.
 */

import { usePalette } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { HalePortrait } from "../molecules/HalePortrait";
import type { AuditorVariantProps } from "./AuditorNow";
import { CallOffButton } from "./CallOffButton";
import { NUMERAL } from "./kits";

const PAPER = "#dfe4ea";
const INK = "#14163a";
const STAMP = "#a61f1f";

export function AuditorNotice({ headline, zone, lands, callOff }: AuditorVariantProps) {
  const C = usePalette();
  const Icon = ZONE_ICONS[zone];
  return (
    <section aria-label="Notice from Inspector Hale" style={{ position: "relative", width: 236, boxSizing: "border-box", padding: "10px 12px 11px", background: PAPER, color: INK, transform: "rotate(-1.5deg)", boxShadow: `0 6px 18px ${C.bg}`, clipPath: "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)" }}>
      <span aria-hidden style={{ position: "absolute", top: 0, right: 0, width: 20, height: 20, background: "#98a3b5", clipPath: "polygon(0 0, 100% 100%, 0 100%)" }} />
      <div style={{ paddingBottom: 4, borderBottom: `2px solid ${INK}`, fontSize: 12, fontWeight: 700 }}>Corporate form 44-C</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "8px 0" }}>
        <Icon color={INK} size={32} />
        <span style={{ flex: 1, fontSize: 18, fontWeight: 800, lineHeight: "20px" }}>{headline}</span>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3px 7px 4px", border: `3px solid ${STAMP}`, borderRadius: 4, color: STAMP, fontSize: 11, fontWeight: 800, transform: "rotate(8deg)" }}>
          Cycle <span style={{ ...NUMERAL, fontSize: 23 }}>{lands}</span>
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: `2px dashed ${INK}77` }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, lineHeight: "14px" }}>
          <HalePortrait mood="watching" color={INK} bg={PAPER} width={30} /> Insp.<br />Hale
        </span>
        <CallOffButton cost={callOff} ink={INK} />
      </div>
    </section>
  );
}
