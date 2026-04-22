/**
 * Influence pip track — max pips filling from bottom-up as faction influence
 * advances. Pip size scales with max so the track stays compact. A subtle
 * gap at the gate position marks the unlock threshold.
 */

import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";

interface InfTrackProps {
  value: number;
  max: number;
  gate: number;
  color: string;
  color0: string;
  label: string;
}

export function InfTrack({ value, max, gate, color, color0, label }: InfTrackProps) {
  const C = usePalette();
  const pipSize = Math.min(14, Math.max(6, Math.floor(120 / max)));
  return (
    <Tip tip={`${label}: ${value}/${max} influence. Reach ${gate} to unlock gated slot.`}>
      <div
        style={{
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "center",
          padding: "4px 8px 4px 4px",
          gap: 2,
        }}
      >
        {Array.from({ length: max }, (_, i) => i).map((i) => (
          <div
            key={i}
            style={{
              width: pipSize,
              height: pipSize,
              borderRadius: "50%",
              background: i < value ? color0 : C.bg,
              border: `${pipSize <= 8 ? 1 : 2}px solid ${i < value ? color : C.bd}`,
              transition: "all 0.3s",
              boxShadow: i < value ? `0 0 4px ${color0}44` : "none",
              marginBottom: i === gate - 1 ? 4 : 0,
            }}
          />
        ))}
      </div>
    </Tip>
  );
}
