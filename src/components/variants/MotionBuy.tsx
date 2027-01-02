/** Three ways to animate buying a card. */

import { usePalette } from "../../stores/settings-store";
import { IconDeck, IconReq } from "../atoms/icons";
import { corner, NUMERAL, tint } from "./kits";
import { MiniCard } from "./MiniCard";
import { MotionStage } from "./MotionStage";
import { FOR_SALE } from "./sample";

export type BuyMotion = "now" | "pull" | "stamp";

const COPY: Record<BuyMotion, [string, string]> = {
  now: ["Current", "The card shrinks into the discard pile. 500 ms"],
  pull: ["Pull from the shelf", "Req pays in, the card comes forward, goes to your pile and the shelf closes up. 1.6 s"],
  stamp: ["Sold", "Stamped, drops through the shelf, and a new card is dealt into the gap. 1.8 s"],
};

interface MotionBuyProps {
  motion: BuyMotion;
  bare?: boolean;
}

export function MotionBuy({ motion, bare }: MotionBuyProps) {
  const C = usePalette();
  const [bought, second, third] = [FOR_SALE[1], FOR_SALE[2], FOR_SALE[3]];
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare}>
      <div style={{ position: "absolute", left: 14, top: 60, width: 280, height: 134, boxSizing: "border-box", border: `2px solid ${tint(C.pri, 35)}`, background: "#07072f", ...corner("m") }} />
      {motion === "stamp" && <div className="v-deal" style={{ position: "absolute", left: 22, top: 68 }}><MiniCard card={FOR_SALE[0]} reachable={false} /></div>}
      {[second, third].map((card, i) => (
        <div key={card.id} className={motion === "pull" ? "v-closeGap" : undefined} style={{ position: "absolute", left: 114 + i * 92, top: 68, transform: motion === "pull" ? "translateX(-92px)" : undefined }}>
          <MiniCard card={card} reachable />
        </div>
      ))}
      <div className={motion === "now" ? "v-buyNow" : motion === "pull" ? "v-buyPull" : "v-drop"} style={{ position: "absolute", left: 22, top: 68, opacity: 0 }}>
        <MiniCard card={bought} reachable />
        {motion === "stamp" && (
          <span className="v-sold" style={{ position: "absolute", left: 8, top: 40, padding: "2px 8px 4px", background: "#dfe4ea", color: "#a61f1f", border: "3px solid #a61f1f", borderRadius: 4, fontSize: 19, fontWeight: 800, lineHeight: 1, transform: "rotate(-12deg)" }}>Sold</span>
        )}
      </div>
      {motion !== "now" &&
        [0, 1].map((i) => (
          <span key={i} className="v-paid" style={{ position: "absolute", left: 318, top: 16, opacity: 0, animationDelay: `${i * 0.09}s`, ["--to" as string]: "translate(-258px,88px)" }}>
            <IconReq color={C.pri} size={24} />
          </span>
        ))}
      <div style={{ position: "absolute", right: 20, top: 12, display: "flex", alignItems: "center", gap: 5 }}>
        <IconReq color={C.pri} size={27} />
        <span style={{ position: "relative", width: 22, height: 32, fontSize: 32, ...NUMERAL }}>
          <span className="v-until30" style={{ position: "absolute", opacity: 0 }}>3</span>
          <span className="v-after30" style={{ position: "absolute" }}>1</span>
        </span>
      </div>
      <div style={{ position: "absolute", right: 24, top: 134, display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 10px", border: `2px solid ${tint(C.pri, 45)}`, background: C.bg, fontSize: 12, fontWeight: 600, ...corner("m") }}>
        <IconDeck color={C.pri} size={26} /> Discard
      </div>
    </MotionStage>
  );
}
