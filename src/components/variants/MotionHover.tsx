/** Ways a note or a card can come up under the pointer, and leave again. */

import type { CSSProperties, ReactNode } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CornerTicks } from "./CornerTicks";
import { Cursor } from "./Cursor";
import { HOVER_CSS } from "./hover-css";
import { DISPLAY, tint } from "./kits";
import { MiniCard } from "./MiniCard";
import { MotionStage } from "./MotionStage";
import { HAND, OPEN_MARKET } from "./sample";
import { SlotBayRepair } from "./SlotBayRepair";

export type HoverMotion = "now" | "callout" | "brackets" | "lift";

const COPY: Record<HoverMotion, [string, string]> = {
  now: ["Current", "Waits 350 ms, then the note pops in. It vanishes the same way."],
  callout: ["Callout", "A line runs out and the note unrolls from it. In 420 ms, out 180 ms"],
  brackets: ["Brackets", "Four ticks pull the note open, then snap shut. In 300 ms, out 110 ms"],
  lift: ["Lift, for cards", "The card itself grows and its neighbors make room. In 250 ms, out 150 ms"],
};

interface MotionHoverProps {
  motion: HoverMotion;
  bare?: boolean;
}

const NOTE_W = 196;
const NOTE_H = 76;

export function MotionHover({ motion, bare }: MotionHoverProps) {
  const C = usePalette();
  const color = useSettingsStore((s) => s.zoneColors.market);

  const note = (cls: (name: string) => string): ReactNode => {
    const text = (
      <div style={{ padding: "9px 12px", fontSize: 13, lineHeight: "18px", textAlign: "left" }}>
        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: "20px", ...DISPLAY }}>Bargain Bin</div>
        Pay 2 Money, get 3 Scrap and 1 repair.
      </div>
    );
    const sheet: CSSProperties = { position: "absolute", inset: 0, boxSizing: "border-box", background: "#0b1550", border: `1px solid ${motion === "now" ? tint(C.pri, 35) : C.pri}` };
    if (motion === "now") return <div className={cls("blink")} style={{ ...sheet, borderRadius: 6, opacity: 0 }}>{text}</div>;
    if (motion === "callout")
      return (
        <>
          <svg viewBox="0 0 40 40" width={40} height={40} aria-hidden style={{ position: "absolute", left: -24, top: NOTE_H - 1, overflow: "visible" }}>
            <path className={cls("lead")} d="M4 34 L4 12 L24 0" pathLength={1} fill="none" stroke={C.pri} strokeWidth={2} strokeDasharray={1} strokeDashoffset={1} />
          </svg>
          <div className={cls("unroll")} style={{ ...sheet, borderLeftWidth: 4, clipPath: "inset(0 100% 0 0)" }}>
            <div className={cls("read")} style={{ opacity: 0 }}>{text}</div>
          </div>
        </>
      );
    return (
      <>
        <div className={cls("open")} style={{ ...sheet, clipPath: "inset(50% 50% 50% 50%)" }}>{text}</div>
        <CornerTicks className={cls("pull")} color={C.pri5} />
      </>
    );
  };

  const side = (live: boolean) => {
    const cls = (name: string) => (live ? name : `v-${name}`);
    if (motion === "lift")
      return (
        <div className={live ? "try-hover" : undefined} style={{ position: "absolute", left: live ? 334 : 24, top: 112, display: "flex", gap: 6, pointerEvents: live ? "auto" : "none" }}>
          {HAND.slice(1, 4).map((card, i) => (
            <div key={card.id} className={live ? "lift" : i === 1 ? "v-lift" : "v-aside"} style={{ "--x": i - 1, position: "relative", zIndex: !live && i === 1 ? 2 : undefined, transformOrigin: "50% 100%" } as CSSProperties}>
              <MiniCard card={{ ...card, id: `${live}-${card.id}` }} reachable={i === 1} />
            </div>
          ))}
        </div>
      );
    return (
      <div className={live ? "try-hover" : undefined} style={{ position: "absolute", left: live ? 326 : 34, top: 138, width: 88, pointerEvents: live ? "auto" : "none" }}>
        <SlotBayRepair slot={OPEN_MARKET.slots[1]} zone="market" color={color} />
        <div style={{ position: "absolute", left: 38, top: -110, width: NOTE_W, height: NOTE_H, pointerEvents: "none" }}>{note(cls)}</div>
      </div>
    );
  };

  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare} kit="draft" css={HOVER_CSS} width={620} height={266}>
      {side(false)}
      <Cursor className="v-point" left={motion === "lift" ? 158 : 92} top={motion === "lift" ? 176 : 182} />
      {side(true)}
      <span style={{ position: "absolute", left: motion === "lift" ? 334 : 326, top: 239, width: motion === "lift" ? 264 : 88, textAlign: "center", fontSize: 13, color: C.pri3 }}>Try it</span>
    </MotionStage>
  );
}
