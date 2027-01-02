/** Ways a button can answer to the pointer and to a press. */

import type { CSSProperties } from "react";
import { usePalette } from "../../stores/settings-store";
import { CornerTicks } from "./CornerTicks";
import { Cursor } from "./Cursor";
import { PRESS_CSS } from "./hover-css";
import { DISPLAY, tint } from "./kits";
import { MotionStage } from "./MotionStage";

export type PressMotion = "now" | "lock" | "ink" | "key";

const COPY: Record<PressMotion, [string, string]> = {
  now: ["Current", "Only the pointer changes. The button itself doesn't react."],
  lock: ["Lock on", "Corner ticks spread on hover and bite on press. 180 ms, then 50 ms"],
  ink: ["Ink", "The outline is drawn on hover, and a press floods it. 300 ms, then 100 ms"],
  key: ["Key", "Lifts on hover, goes all the way down on press. 160 ms, then 50 ms"],
};

interface MotionPressProps {
  motion: PressMotion;
  bare?: boolean;
}

const W = 148;
const H = 58;

export function MotionPress({ motion, bare }: MotionPressProps) {
  const C = usePalette();
  // The loop and the real button share their markup; only the class names differ.
  const button = (live: boolean) => {
    const cls = (name: string) => (live ? name : `v-${name}`);
    const cover: CSSProperties = { position: "absolute", inset: 0 };
    return (
      <button
        type="button"
        className={live ? "try-press" : undefined}
        tabIndex={live ? 0 : -1}
        style={{ position: "relative", width: W, height: H, padding: 0, border: "none", background: "transparent", color: C.pri, fontSize: 21, fontWeight: 700, pointerEvents: live ? "auto" : "none", ...DISPLAY }}
      >
        {motion === "key" ? (
          <>
            <span className={cls("wave")} style={{ ...cover, border: `2px solid ${C.pri}`, opacity: 0 }} />
            <span className={cls("key")} style={{ ...cover, display: "flex", alignItems: "center", justifyContent: "center", color: C.bg, background: C.pri, boxShadow: "0 4px 0 #1b4a78" }}>LOG</span>
          </>
        ) : (
          <>
            <span style={{ ...cover, boxSizing: "border-box", border: `1px solid ${tint(C.pri, motion === "now" ? 100 : 45)}`, background: tint(C.bg, 80) }} />
            {motion === "lock" && <span className={cls("wash")} style={{ ...cover, background: C.pri, opacity: 0 }} />}
            {motion === "lock" && <CornerTicks className={cls("tick")} color={C.pri5} />}
            {motion === "ink" && <span className={cls("flood")} style={{ ...cover, background: C.pri, transformOrigin: "0 50%", transform: "scaleX(0)" }} />}
            {motion === "ink" && (
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden style={{ ...cover, overflow: "visible" }}>
                <path className={cls("draw")} d={`M0 0H${W}V${H}H0Z`} pathLength={1} fill="none" stroke={C.pri5} strokeWidth={3} strokeDasharray={1} strokeDashoffset={1} />
              </svg>
            )}
            <span className={motion === "now" ? undefined : cls("word")} style={{ position: "relative", color: C.pri }}>LOG</span>
          </>
        )}
      </button>
    );
  };
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare} kit="draft" css={PRESS_CSS}>
      <div style={{ position: "absolute", left: 32, top: 78 }}>{button(false)}</div>
      <Cursor className="v-cursor" left={120} top={110} />
      <div style={{ position: "absolute", right: 32, top: 78 }}>{button(true)}</div>
      <span style={{ position: "absolute", right: 32, top: 156, width: W, textAlign: "center", fontSize: 13, color: C.pri3 }}>Try it</span>
    </MotionStage>
  );
}
