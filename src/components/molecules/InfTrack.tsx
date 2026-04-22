/**
 * Influence pip track — dots filling from bottom-up as faction influence
 * advances toward the gate threshold. A "+N" badge appears when influence
 * exceeds the gate, since the cap (INFLUENCE_CAP) is higher than the gate.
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
  const overflow = Math.max(0, value - gate);
  return (
    <Tip tip={`${label}: ${value}/${max} influence. Reach ${gate} to unlock gated slot.`}>
      <div
        style={{
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "center",
          gap: 4,
          padding: "4px 8px 4px 4px",
        }}
      >
        {overflow > 0 && (
          <div style={{ fontSize: 9, fontWeight: 700, color, lineHeight: 1, marginBottom: 2 }}>
            +{overflow}
          </div>
        )}
        {Array.from({ length: gate }, (_, i) => i).map((i) => (
          <div
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: i < value ? color0 : C.bg,
              border: `2px solid ${i < value ? color : C.bd}`,
              transition: "all 0.3s",
              boxShadow: i < value ? `0 0 6px ${color0}44` : "none",
            }}
          />
        ))}
      </div>
    </Tip>
  );
}
