/**
 * Goal as a launch clock. The ring is time and the ship is work, so being
 * late shows as an emptier ship than ring.
 */

import { usePalette } from "../../stores/settings-store";
import { ShipHull } from "../molecules/ShipHull";
import { IconSpanner } from "./Glyphs";
import { SHIP_COLORS, type GoalVariantProps } from "./GoalNow";
import { DISPLAY, NUMERAL, tint } from "./kits";

const R = 118;
const GAP = 5;

/** Arc for one cycle on the upper part of a circle, from 200 to -20 degrees. */
function arc(i: number, count: number): string {
  const span = 220 / count;
  const point = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(130 + R * Math.cos(a)).toFixed(1)} ${(130 - R * Math.sin(a)).toFixed(1)}`;
  };
  return `M${point(200 - i * span - GAP / 2)} A${R} ${R} 0 0 1 ${point(200 - (i + 1) * span + GAP / 2)}`;
}

export function GoalCountdown({ name, target, done, cycle, cycles, pace, width = 320 }: GoalVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Current contract" style={{ position: "relative", width, height: 232 }}>
      <svg viewBox="0 0 260 190" width={290} aria-hidden style={{ position: "absolute", top: 0, left: (width - 290) / 2, overflow: "visible" }}>
        {Array.from({ length: cycles }, (_, i) => (
          <path key={i} d={arc(i, cycles)} fill="none" strokeWidth={i + 1 === cycle ? 11 : 7} stroke={i + 1 < cycle ? tint(C.pri, 20) : i + 1 === cycle ? C.warn1 : C.pri} />
        ))}
      </svg>
      <div style={{ position: "absolute", top: 35, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.warn1 }}>{cycles - cycle + 1} {cycles === cycle ? "cycle" : "cycles"} to launch</div>
        <div style={{ fontSize: 16, fontWeight: 700, ...DISPLAY }}>{name}</div>
        <div style={{ width: 200, margin: "6px auto 4px" }}>
          <ShipHull shape={0} target={target} progress={done} preview={done + pace} {...SHIP_COLORS(C)} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
          <IconSpanner size={27} />
          <span style={{ ...NUMERAL, fontSize: 42 }}>{target - done}</span>
          <span style={{ fontSize: 14, fontWeight: 600, textAlign: "left", lineHeight: "16px" }}>{target - done === 1 ? "repair" : "repairs"}<br />to go</span>
        </div>
        <div style={{ marginTop: 3, fontSize: 13, fontWeight: 600, color: C.warn1 }}>{pace} due this cycle</div>
      </div>
    </section>
  );
}
