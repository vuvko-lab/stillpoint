/** Inspector Hale as in the prototype: a small box with a line of text. */

import { usePalette } from "../../stores/settings-store";
import { HalePortrait } from "../molecules/HalePortrait";
import { CallOffButton } from "./CallOffButton";
import { corner } from "./kits";

export interface AuditorVariantProps {
  headline: string;
  /** Zone her move hits. */
  zone: string;
  /** Cycle it lands in, and the one being played. */
  lands: number;
  cycle: number;
  cycles: number;
  callOff: number;
}

export function AuditorNow({ headline, callOff }: AuditorVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Inspector Hale" style={{ display: "flex", gap: 8, width: 312, boxSizing: "border-box", padding: 6, background: `${C.bg}e6`, border: `1px solid ${C.err2}88`, ...corner("m") }}>
      <HalePortrait mood="watching" color={C.err2} bg={C.bg} width={58} />
      <div style={{ flex: 1, lineHeight: 1.25 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: C.err2 }}>INSPECTOR HALE</div>
        <div style={{ fontSize: 12, fontWeight: 700 }}>Next cycle: {headline.toLowerCase()}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: C.pri3 }}>
          Make Parts first. <CallOffButton cost={callOff} />
        </div>
      </div>
    </section>
  );
}
