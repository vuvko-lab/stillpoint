/**
 * Compact "Until next SYNC" countdown — shows how many cycles
 * remain until the next sync audit. Used in the docks zone header
 * (both MapBoard and ZonePanel views).
 */

import { fs } from "../../lib/fs";
import { usePalette } from "../../stores/settings-store";
import { SquareTracker } from "./SquareTracker";

export function untilSyncDays(cycle: number): number {
  if (cycle <= 0) return 5;
  return 5 - ((cycle - 1) % 5);
}

interface UntilSyncTrackerProps {
  cycle: number;
  size?: number;
  showLabel?: boolean;
}

export function UntilSyncTracker({ cycle, size = 12, showLabel = true }: UntilSyncTrackerProps) {
  const C = usePalette();
  const days = untilSyncDays(cycle);
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
      {showLabel && (
        <span
          style={{
            fontSize: fs("sm"),
            fontWeight: 700,
            color: C.dim,
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          Cycles until SYNC:
        </span>
      )}
      <SquareTracker
        count={days}
        max={5}
        fillDirection="right-to-left"
        filledColor={C.err0}
        emptyColor={C.bg}
        borderColor={C.err1}
        borderWidth={2}
        size={size}
        gap={3}
      />
    </div>
  );
}
