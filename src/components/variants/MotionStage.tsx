/** A small looping stage for one way of animating one action. */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { KitScope } from "./KitScope";
import { MOTION_CSS } from "./motion-css";

export const STAGE_W = 400;
export const STAGE_H = 230;

interface MotionStageProps {
  name: string;
  /** What happens, and how long it takes. */
  note: string;
  children: ReactNode;
  /** Set when the page already carries the keyframes. */
  bare?: boolean;
}

export function MotionStage({ name, note, children, bare = false }: MotionStageProps) {
  const C = usePalette();
  return (
    <KitScope kit="plate" style={{ width: STAGE_W, background: "#08083a" }}>
      {!bare && <style>{MOTION_CSS}</style>}
      <div style={{ position: "relative", height: STAGE_H, overflow: "hidden", background: "#0a1a38" }}>{children}</div>
      <div style={{ padding: "11px 16px 15px", minHeight: 52 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{name}</div>
        <div style={{ marginTop: 2, fontSize: 13, color: C.pri3 }}>{note}</div>
      </div>
    </KitScope>
  );
}
