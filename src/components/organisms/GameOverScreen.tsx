/**
 * End-of-run screen — shown on strike 3 (terminated) or after cycle 30
 * (survived). A single "New Assignment" button calls back into the
 * parent to run the full restart.
 */

import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface GameOverScreenProps {
  terminated: boolean;
  onRestart: () => void;
}

export function GameOverScreen({ terminated, onRestart }: GameOverScreenProps) {
  const C = usePalette();
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          fontSize: fs("display"),
          fontWeight: 700,
          color: terminated ? C.err1 : C.ok1,
        }}
      >
        {terminated ? "TERMINATED" : "STATION SURVIVES"}
      </div>
      <button
        onClick={onRestart}
        style={{
          padding: "10px 28px",
          background: "transparent",
          border: `2px solid ${C.pri}`,
          color: C.pri,
          borderRadius: 8,
          fontFamily: "inherit",
          fontSize: fs("md"),
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        New Assignment
      </button>
    </div>
  );
}
