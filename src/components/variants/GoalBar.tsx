/**
 * Goal as a boss bar. One segment per repair, with a marker where you need to
 * be by the end of this cycle.
 */

import { usePalette } from "../../stores/settings-store";
import { ShipHull } from "../molecules/ShipHull";
import { IconSpanner } from "./Glyphs";
import { SHIP_COLORS, type GoalVariantProps } from "./GoalNow";
import { corner, DISPLAY, NUMERAL, tint } from "./kits";
import { Panel } from "./Panel";

export function GoalBar({ name, target, done, cycle, cycles, pace, width = 320 }: GoalVariantProps) {
  const C = usePalette();
  const cyclesLeft = cycles - cycle + 1;
  const due = done + pace;
  return (
    <section aria-label="Current contract" style={{ width }}>
      <Panel tone={C.pri} size="m" style={{ padding: "7px 11px 10px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 17, fontWeight: 700, ...DISPLAY }}>{name}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.warn1 }}>
            <span style={{ ...NUMERAL, fontSize: 20 }}>{cyclesLeft}</span> {cyclesLeft === 1 ? "cycle" : "cycles"} left
          </span>
        </div>
        <div role="img" aria-label={`${done} of ${target} repairs done, ${due} due this cycle`} style={{ display: "flex", gap: 3, marginTop: 6 }}>
          {Array.from({ length: target }, (_, i) => (
            <span key={i} style={{ flex: 1, height: 25, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", background: i < done ? C.ok1 : i < due ? tint(C.warn1, 26) : tint(C.err1, 22), border: i < done ? "none" : i < due ? `2px solid ${C.warn1}` : `1px solid ${tint(C.err1, 60)}`, ...corner("s") }}>
              {i >= done && i < due && <IconSpanner color={C.warn1} size={15} />}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: done + pace >= target ? "space-between" : undefined, whiteSpace: "nowrap", marginTop: 5, fontSize: 12, fontWeight: 600 }}>
          <span style={{ width: done + pace >= target ? undefined : `${(done / target) * 100}%`, color: C.ok1 }}>{done} done</span>
          <span style={{ color: C.warn1 }}>{pace} due this cycle</span>
        </div>
      </Panel>
      <div style={{ width: 250, margin: "18px auto 0" }}>
        <ShipHull shape={0} target={target} progress={done} preview={due} {...SHIP_COLORS(C)} />
      </div>
    </section>
  );
}
