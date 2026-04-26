/**
 * Strike-counter pill: label + 3-square tracker. Three strikes ends the
 * run, so this lives in the header next to the resource counters.
 */

import { fs } from "../../lib/fs";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { SquareTracker } from "../molecules/SquareTracker";

interface StrikesIndicatorProps {
  strikes: number;
  size?: number;
}

export function StrikesIndicator({ strikes, size = 11 }: StrikesIndicatorProps) {
  const C = usePalette();
  return (
    <Tip
      tip={`Strikes: ${strikes}/3. Miss a dock job deadline or can't pay overhead with 0 Corp influence = strike. 3 strikes = fired.`}
    >
      <span
        data-testid="strikes"
        data-value={strikes}
        style={{ display: "inline-flex", alignItems: "center", gap: 4, lineHeight: 1 }}
      >
        <span style={{ fontSize: fs("xs"), color: C.muted, letterSpacing: "0.05em", lineHeight: 1 }}>
          STRIKES
        </span>
        <SquareTracker
          count={strikes}
          max={3}
          fillDirection="left-to-right"
          filledColor={C.err0}
          emptyColor={C.bg}
          borderColor={C.bd}
          borderWidth={2}
          size={size}
          gap={3}
        />
      </span>
    </Tip>
  );
}
