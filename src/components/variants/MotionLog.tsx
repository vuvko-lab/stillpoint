/** Three ways to animate logging the rest of the hand. */

import { usePalette } from "../../stores/settings-store";
import { IconReq } from "../atoms/icons";
import { NUMERAL } from "./kits";
import { MiniCard } from "./MiniCard";
import { MotionStage } from "./MotionStage";
import { HAND } from "./sample";

export type LogMotion = "now" | "count" | "sweep";

const COPY: Record<LogMotion, [string, string]> = {
  now: ["Current", "All cards flash and slide off together, and the total changes. 500 ms"],
  count: ["Count it in", "Each card hops and throws its Req into the counter, with a bigger pop each time. 1.9 s"],
  sweep: ["Sweep", "The cards gather into one stack and go into the counter together. 1.1 s"],
};

const LEFT = [18, 110, 202];

interface MotionLogProps {
  motion: LogMotion;
  bare?: boolean;
}

export function MotionLog({ motion, bare }: MotionLogProps) {
  const C = usePalette();
  const cards = HAND.slice(0, 3);
  const number = { position: "absolute", left: 0, top: 0 } as const;
  return (
    <MotionStage name={COPY[motion][0]} note={COPY[motion][1]} bare={bare}>
      <div style={{ position: "absolute", right: 18, top: 26, display: "flex", alignItems: "center", gap: 6 }}>
        <IconReq color={C.pri} size={30} />
        <span className={motion === "count" ? "v-ticks" : motion === "sweep" ? "v-pop42" : "v-pop30"} style={{ position: "relative", width: 28, height: 40, fontSize: 40, ...NUMERAL }}>
          {motion === "count" ? (
            ["v-step1", "v-step2", "v-step3", "v-step4"].map((step, i) => (
              <span key={step} className={step} style={{ ...number, opacity: i === 3 ? 1 : 0 }}>{[0, 1, 2, 4][i]}</span>
            ))
          ) : (
            <>
              <span className={motion === "sweep" ? "v-until42" : "v-until30"} style={{ ...number, opacity: 0 }}>0</span>
              <span className={motion === "sweep" ? "v-after42" : "v-after30"} style={number}>4</span>
            </>
          )}
        </span>
      </div>
      {cards.map((card, i) => (
        <div
          key={card.id}
          className={motion === "now" ? "v-logNow" : motion === "sweep" ? "v-gather" : "v-logHop"}
          style={{
            position: "absolute",
            left: LEFT[i],
            top: 88,
            animationDelay: motion === "count" ? `${0.36 + i * 0.504}s` : undefined,
            ["--to" as string]: `translate(${(1 - i) * 92}px,-4px) rotate(${(i - 1) * 5}deg)`,
            ["--away" as string]: `translate(${(1 - i) * 92 + 212}px,-88px) scale(.25)`,
          }}
        >
          <MiniCard card={card} reachable={false} />
        </div>
      ))}
      {motion === "count" &&
        cards.map((card, i) => (
          <span key={card.id} className="v-logReq" style={{ position: "absolute", left: LEFT[i] + 28, top: 108, opacity: 0, animationDelay: `${0.36 + i * 0.504}s`, ["--to" as string]: `translate(${280 - LEFT[i]}px,-82px)` }}>
            <IconReq color={C.pri} size={30} />
          </span>
        ))}
    </MotionStage>
  );
}
