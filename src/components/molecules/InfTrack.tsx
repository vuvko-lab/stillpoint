/**
 * Influence pip track — five dots filling from bottom-up as the
 * faction influence counter advances from 0 to 5.
 */

import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";

interface InfTrackProps {
  value: number;
  color: string;
  color0: string;
  label: string;
}

export function InfTrack({ value, color, color0, label }: InfTrackProps) {
  const C = usePalette();
  return (
    <Tip tip={`${label}: ${value}/5 influence. Reach 5 to unlock gated slot.`}>
      <div
        style={{
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "center",
          gap: 4,
          padding: "4px 8px 4px 4px",
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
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
