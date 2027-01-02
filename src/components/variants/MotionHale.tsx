/** Three ways to animate Hale closing a zone. */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { HalePortrait } from "../molecules/HalePortrait";
import { GATE_RED } from "./GateBadge";
import { NUMERAL } from "./kits";
import { MotionStage } from "./MotionStage";
import { WORKSHOP } from "./sample";
import { SlotTicket } from "./SlotTicket";
import { ZoneSpine } from "./ZoneSpine";

export type HaleMotion = "now" | "shutter" | "tape";

const COPY: Record<HaleMotion, [string, string]> = {
  now: ["Current", "A banner covers the board, and the zone changes behind it. 2.6 s"],
  shutter: ["Shutter", "A hangar door slams over the zone itself, and Hale looks in. 1.4 s"],
  tape: ["Red tape", "Two strips of tape cross the zone, then a stamp. 1.3 s"],
};

interface MotionHaleProps {
  motion: HaleMotion;
  bare?: boolean;
}

export function MotionHale({ motion, bare }: MotionHaleProps) {
  const C = usePalette();
  const color = useSettingsStore((s) => s.zoneColors.shop);
  const zone = (closed: boolean) => (
    <ZoneSpine zone={WORKSHOP} color={color}>
      {WORKSHOP.slots.map((slot) => <SlotTicket key={slot.name} slot={closed ? { ...slot, status: "closed" } : slot} zone="shop" color={color} />)}
    </ZoneSpine>
  );
  const tape = { position: "absolute", left: -30, width: 390, height: 26, lineHeight: "26px", overflow: "hidden", whiteSpace: "nowrap", background: GATE_RED, color: "#fff", fontSize: 14, fontWeight: 700, letterSpacing: "0.05em" } as const;
  const words = "Under inspection  /  Under inspection  /  Under inspection  /  Under inspection";
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare}>
      <div className={motion === "shutter" ? "v-thud" : motion === "tape" ? "v-thud45" : undefined} style={{ position: "absolute", left: 35, top: 66 }}>
        {zone(false)}
        {motion === "now" && <div className="v-after30" style={{ position: "absolute", inset: 0 }}>{zone(true)}</div>}
        {motion === "shutter" && (
          <div style={{ position: "absolute", left: 0, top: -3, right: 0, bottom: -4, overflow: "hidden" }}>
            <div className="v-shutter" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, background: `repeating-linear-gradient(#3a2030 0 11px, #24132b 11px 14px)`, borderBottom: `7px solid ${GATE_RED}` }}>
              <span style={{ fontSize: 22, fontWeight: 700, ...NUMERAL }}>Closed</span>
              <span style={{ alignSelf: "flex-end", height: 76, overflow: "hidden" }}>
                <span className="v-haleUp" style={{ display: "block" }}><HalePortrait mood="pleased" color={C.err2} bg={C.bg} width={70} /></span>
              </span>
            </div>
          </div>
        )}
        {motion === "tape" && (
          <div style={{ position: "absolute", left: 0, right: 0, top: -22, bottom: -22, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, transform: "rotate(-10deg)" }}><div className="v-tapeA" style={{ ...tape, top: 52 }}>{words}</div></div>
            <div style={{ position: "absolute", inset: 0, transform: "rotate(9deg)" }}><div className="v-tapeB" style={{ ...tape, top: 52 }}>{words}</div></div>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="v-stamp" style={{ padding: "5px 16px 7px", background: "#dfe4ea", color: "#a61f1f", border: "4px solid #a61f1f", borderRadius: 5, fontSize: 27, fontWeight: 800, lineHeight: 1, transform: "rotate(-9deg)" }}>Closed</span>
            </div>
          </div>
        )}
      </div>
      {motion === "now" && (
        <div className="v-banner" style={{ position: "absolute", left: 0, right: 0, top: 66, height: 90, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, background: `${C.bg}f0`, opacity: 0 }}>
          <HalePortrait mood="pleased" color={C.err2} bg={C.bg} width={58} />
          <span style={{ fontSize: 24, fontWeight: 700 }}>Cycle 3 of 5<br /><span style={{ fontSize: 16, color: C.err2 }}>Workshop closed</span></span>
        </div>
      )}
    </MotionStage>
  );
}
