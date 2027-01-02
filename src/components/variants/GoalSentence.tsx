/**
 * Goal as one order: how many repairs, by when. What is left is the big
 * number, and the plates to do this cycle pulse on the ship itself.
 */

import { usePalette } from "../../stores/settings-store";
import { ShipHull } from "../molecules/ShipHull";
import { IconSpanner } from "./Glyphs";
import { SHIP_COLORS, type GoalVariantProps } from "./GoalNow";
import { DISPLAY, NUMERAL } from "./kits";

export function GoalSentence({ name, target, done, cycle, cycles, pace, width = 320 }: GoalVariantProps) {
  const C = usePalette();
  const cyclesLeft = cycles - cycle + 1;
  const word = { fontSize: 15, fontWeight: 600, lineHeight: "17px", textAlign: "left" } as const;
  return (
    <section aria-label="Current contract" style={{ width }}>
      <div style={{ textAlign: "center", fontSize: 21, fontWeight: 700, ...DISPLAY, textTransform: "var(--v-title-case)" as "none" }}>{name}</div>
      <div style={{ width: 280, margin: "12px auto 10px" }}>
        <ShipHull shape={0} target={target} progress={done} preview={done + pace} {...SHIP_COLORS(C)} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <IconSpanner size={34} />
          <span style={{ ...NUMERAL, fontSize: 52 }}>{target - done}</span>
          <span style={word}>{target - done === 1 ? "repair" : "repairs"}<br />to go</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 8, color: C.warn1 }}>
          <span style={{ ...NUMERAL, fontSize: 52 }}>{cyclesLeft}</span>
          <span style={word}>{cyclesLeft === 1 ? "cycle" : "cycles"}<br />left</span>
        </span>
      </div>
      <div style={{ marginTop: 6, textAlign: "center", fontSize: 14, fontWeight: 600 }}>
        Do <span style={{ color: C.warn1, fontWeight: 800 }}>{pace} this cycle</span> to stay on time
      </div>
    </section>
  );
}
