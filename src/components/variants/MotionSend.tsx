/** Three ways to animate sending a card to a slot. */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { Glyphs } from "./Glyphs";
import { NUMERAL } from "./kits";
import { MiniCard } from "./MiniCard";
import { MotionStage } from "./MotionStage";
import { CORPORATE, VOSS } from "./sample";
import { BAY_W, SlotBay } from "./SlotBay";

export type SendMotion = "now" | "dock" | "slam";

const COPY: Record<SendMotion, [string, string]> = {
  now: ["Current", "The card rises and fades, then the slot changes. 350 ms"],
  dock: ["Dock", "Lift, fly into the bay, then the pay flies out. 650 ms"],
  slam: ["Slam", "Held over the bay, then hits it with a ring and a shake. 720 ms"],
};

interface MotionSendProps {
  motion: SendMotion;
  bare?: boolean;
}

export function MotionSend({ motion, bare }: MotionSendProps) {
  const C = usePalette();
  const color = useSettingsStore((s) => s.zoneColors.corp);
  const slot = CORPORATE.slots[1];
  const live = motion !== "now";
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare}>
      <div className={motion === "slam" ? "v-thud" : undefined} style={{ position: "absolute", inset: 0 }}>
        <div className={live ? "v-squash" : undefined} style={{ position: "absolute", left: 70, top: 40, width: BAY_W }}>
          <div className="v-until30" style={{ opacity: 0 }}>
            <SlotBay slot={{ ...slot, status: "target" }} zone="corp" color={color} />
          </div>
          <div className="v-after30" style={{ position: "absolute", inset: 0 }}>
            <SlotBay slot={{ ...slot, status: "taken", takenBy: VOSS }} zone="corp" color={color} />
          </div>
          {motion === "slam" && <span className="v-ring" style={{ position: "absolute", left: -6, top: -14, width: 100, height: 100, boxSizing: "border-box", borderRadius: 50, border: `4px solid ${color}`, opacity: 0 }} />}
          {live && <span className="v-payout" style={{ position: "absolute", left: 24, top: 22, opacity: 0 }}><Glyphs parts={slot.reward.slice(0, 1)} size={26} /></span>}
        </div>
        <div style={{ position: "absolute", right: 26, top: 16, display: "flex", alignItems: "center", gap: 6, color: C.warn1 }}>
          <Glyphs parts={[["M"]]} size={27} />
          <span className={live ? "v-count55" : undefined} style={{ position: "relative", width: 20, height: 26, ...NUMERAL, fontSize: 26 }}>
            <span className={live ? "v-until55" : "v-until30"} style={{ position: "absolute", opacity: 0 }}>2</span>
            <span className={live ? "v-after55" : "v-after30"} style={{ position: "absolute" }}>4</span>
          </span>
        </div>
        <div className={`v-send${motion === "now" ? "Now" : motion === "dock" ? "Dock" : "Slam"}`} style={{ position: "absolute", left: 190, top: 98, opacity: 0 }}>
          <MiniCard card={VOSS} reachable />
        </div>
      </div>
    </MotionStage>
  );
}
