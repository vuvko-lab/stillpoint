/** Three ways to animate one repair landing on the ship. */

import { usePalette } from "../../stores/settings-store";
import { ShipHull } from "../molecules/ShipHull";
import { IconSpanner } from "./Glyphs";
import { SHIP_COLORS } from "./GoalNow";
import { NUMERAL } from "./kits";
import { MotionStage } from "./MotionStage";

export type RepairMotion = "now" | "weld" | "crane";

const COPY: Record<RepairMotion, [string, string]> = {
  now: ["Current", "A dot flies in, the plate flashes and the count pops. 480 ms"],
  weld: ["Weld", "The spanner flies in and turns, sparks, the plate fills up, the number rolls. 1.1 s"],
  crane: ["Crane", "A plate comes down on a cable, clunks in and the ship dips under it. 860 ms"],
};

const SHIP_W = 300;
/** Ship units to pixels; the hull drawing is 326 units wide from -26. */
const K = SHIP_W / 326;
const PLATE = { left: 50 + (10 + 3 * 35 + 26) * K, width: 33.5 * K };

interface MotionRepairProps {
  motion: RepairMotion;
  bare?: boolean;
}

export function MotionRepair({ motion, bare }: MotionRepairProps) {
  const C = usePalette();
  const colors = SHIP_COLORS(C);
  const ship = (progress: number) => <ShipHull shape={0} target={8} progress={progress} {...colors} />;
  const roll = motion === "weld";
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare}>
      <div className={motion === "crane" ? "v-bob" : motion === "now" ? "v-thud" : undefined} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: 50, top: 42, width: SHIP_W }}>{ship(3)}</div>
        <div className={motion === "weld" ? "v-weld" : "v-after30"} style={{ position: "absolute", left: 50, top: 42, width: SHIP_W }}>{ship(4)}</div>
        {motion !== "crane" && <div className="v-flash" style={{ position: "absolute", left: PLATE.left, top: 58, width: PLATE.width, height: 68, background: "#fff", opacity: 0 }} />}
      </div>
      {motion === "now" && <span className="v-sparkNow" style={{ position: "absolute", left: 30, top: 150, width: 12, height: 12, borderRadius: 6, background: "#d45b5b", boxShadow: "0 0 12px #d45b5b", opacity: 0 }} />}
      {motion === "weld" && (
        <>
          <span className="v-toolFly" style={{ position: "absolute", left: 22, top: 142, opacity: 0 }}><IconSpanner size={38} /></span>
          {[[-46, -38], [-20, -58], [18, -56], [44, -34], [52, 6], [-54, 4], [30, 34], [-28, 36]].map(([x, y]) => (
            <span key={`${x}${y}`} className="v-ember" style={{ position: "absolute", left: PLATE.left + 13, top: 88, width: 6, height: 6, borderRadius: 3, background: C.warn2, boxShadow: `0 0 8px ${C.warn1}`, opacity: 0, ["--to" as string]: `translate(${x}px,${y}px)` }} />
          ))}
        </>
      )}
      {motion === "crane" && (
        <>
          <div className="v-cable" style={{ position: "absolute", left: PLATE.left + PLATE.width / 2 - 1, top: -110, width: 2, height: 168, background: C.pri, opacity: 0 }} />
          <div className="v-until30" style={{ position: "absolute", inset: 0, opacity: 0 }}>
            <div className="v-crane" style={{ position: "absolute", left: PLATE.left, top: 58, width: PLATE.width, height: 66, boxSizing: "border-box", background: C.ok1, border: `2px solid ${C.ok2}` }} />
          </div>
        </>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 168, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <IconSpanner size={28} />
        <span className={roll ? undefined : "v-pop30"} style={{ position: "relative", width: 30, height: 44, overflow: "hidden", fontSize: 42, ...NUMERAL }}>
          <span className={roll ? "v-rollOut" : "v-until30"} style={{ position: "absolute", left: 0, transform: roll ? "translateY(-110%)" : undefined, opacity: roll ? 1 : 0 }}>5</span>
          <span className={roll ? "v-rollIn" : "v-after30"} style={{ position: "absolute", left: 0 }}>4</span>
        </span>
        <span style={{ fontSize: 15, fontWeight: 600 }}>to go</span>
      </div>
    </MotionStage>
  );
}
