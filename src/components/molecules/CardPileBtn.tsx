/**
 * Compact stack indicator — draw/discard piles in the hand area. The
 * `side` prop is accepted for parity with legacy callsites but no
 * longer affects layout.
 */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { fs } from "../../lib/fs";

interface CardPileBtnProps {
  count: number;
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  side?: "left" | "right";
  tip?: string;
  pileId?: "draw" | "discard";
}

export function CardPileBtn({ count, label, icon, onClick, tip, pileId }: CardPileBtnProps) {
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
          justifyContent: "flex-end",
          gap: 2,
          width: 72,
          height: 72,
          paddingBottom: 6,
          borderRadius: 8,
          cursor: "pointer",
          userSelect: "none",
          background: C.bg1,
          border: `1px solid ${C.bd}`,
          transition: "all 0.15s",
          position: "relative",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: fs("xl"),
            lineHeight: 1,
            pointerEvents: "none",
          }}
        >
          {icon}
        </div>
        <div style={{ fontSize: fs("lg"), fontWeight: 700, color: C.pri, lineHeight: 1 }}>
          {count}
        </div>
        <div
          style={{
            fontSize: fs("micro"),
            fontWeight: 600,
            color: C.muted,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            lineHeight: 1,
          }}
        >
          {label}
        </div>
      </div>
    </Tip>
  );
}
