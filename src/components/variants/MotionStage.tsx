/** A small looping stage for one way of animating one action. */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { KitScope } from "./KitScope";
import type { KitId } from "./kits";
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
  kit?: KitId;
  width?: number;
  height?: number;
  css?: string;
}

export function MotionStage({ name, note, children, bare = false, kit = "plate", width = STAGE_W, height = STAGE_H, css = MOTION_CSS }: MotionStageProps) {
  const C = usePalette();
  return (
    <KitScope kit={kit} style={{ width, background: "#08083a" }}>
      {!bare && <style>{css}</style>}
      <div style={{ position: "relative", height, overflow: "hidden", background: "#0a1a38" }}>{children}</div>
      <div style={{ padding: "11px 16px 15px", minHeight: 52 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{name}</div>
        <div style={{ marginTop: 2, fontSize: 13, color: C.pri3 }}>{note}</div>
      </div>
    </KitScope>
  );
}
