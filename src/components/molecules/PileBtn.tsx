/**
 * Compact stack indicator — draw/discard piles in the hand area. The
 * `side` prop is accepted for parity with legacy callsites but no
 * longer affects layout.
 */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { fs } from "../../lib/fs";

interface PileBtnProps {
  count: number;
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  side?: "left" | "right";
  tip?: string;
  pileId?: "draw" | "discard";
}

export function PileBtn({ count, label, icon, onClick, tip, pileId }: PileBtnProps) {
  const C = usePalette();
  return (
    <Tip tip={tip}>
      <div
        onClick={onClick}
        data-testid={pileId ? `pile-${pileId}` : undefined}
        data-pile={pileId}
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
        <div style={{ fontSize: fs("xl"), lineHeight: 1, marginBottom: 2 }}>{icon}</div>
        <div style={{ fontSize: fs("lg"), fontWeight: 700, color: C.pri }}>{count}</div>
        <div
          style={{
            fontSize: fs("micro"),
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
