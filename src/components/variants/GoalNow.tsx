/** Goal as in the prototype: ship, count and two lines of advice. */

import { usePalette } from "../../stores/settings-store";
import { ShipHull } from "../molecules/ShipHull";
import { IconSpanner } from "./Glyphs";

export interface GoalVariantProps {
  name: string;
  target: number;
  done: number;
  cycle: number;
  cycles: number;
  /** Repairs to do this cycle to finish in time. */
  pace: number;
  width?: number;
}

export const SHIP_COLORS = (C: ReturnType<typeof usePalette>) =>
  ({ lineColor: C.pri, doneColor: C.ok1, brokenColor: C.err1, previewColor: C.warn1, bg: C.bg }) as const;

export function GoalNow({ name, target, done, cycle, cycles, pace, width = 320 }: GoalVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Current contract" style={{ width, textAlign: "center" }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: C.warn1 }}>YOUR CONTRACT</div>
      <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.15 }}>{name}</div>
      <div style={{ width: 220, margin: "10px auto 8px" }}>
        <ShipHull shape={0} target={target} progress={done} {...SHIP_COLORS(C)} />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, lineHeight: 1 }}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>{done}/{target}</span>
        <span style={{ display: "inline-flex", gap: 4, fontSize: 14, fontWeight: 700, color: C.pri3 }}>repairs <IconSpanner size={17} /></span>
      </div>
      <div style={{ marginTop: 6, fontSize: 14, fontWeight: 700 }}>
        <div style={{ color: C.warn1 }}>Leaves in {cycles - cycle + 1} {cycles === cycle ? "cycle" : "cycles"}</div>
        Aim for {pace} {pace === 1 ? "repair" : "repairs"} a cycle
      </div>
    </section>
  );
}
