/**
 * Compact stack indicator — draw/discard piles in the hand area. The
 * `side` prop is accepted for parity with legacy callsites but no
 * longer affects layout.
 */

import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";

interface PileBtnProps {
  count: number;
  label: string;
  icon: string;
  onClick?: () => void;
  side?: "left" | "right";
  tip?: string;
}

export function PileBtn({ count, label, icon, onClick, tip }: PileBtnProps) {
  const C = usePalette();
  return (
    <Tip tip={tip}>
      <div
        onClick={onClick}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 56,
          height: 72,
          borderRadius: 8,
          cursor: "pointer",
          userSelect: "none",
          background: C.bg1,
          border: `1px solid ${C.bd}`,
          transition: "all 0.15s",
          position: "relative",
        }}
      >
        <div style={{ fontSize: 22, lineHeight: 1, marginBottom: 2 }}>{icon}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: C.pri }}>{count}</div>
        <div
          style={{
            fontSize: 9,
            fontWeight: 600,
            color: C.muted,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </div>
      </div>
    </Tip>
  );
}
