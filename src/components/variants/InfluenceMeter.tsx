/** Influence as a number and the distance to the next gate it opens. */

import { usePalette } from "../../stores/settings-store";
import { IconPadlock } from "../atoms/icons";
import { NUMERAL, tint } from "./kits";

interface InfluenceMeterProps {
  value: number;
  next: number;
  color: string;
}

export function InfluenceMeter({ value, next, color }: InfluenceMeterProps) {
  const C = usePalette();
  return (
    <span role="img" aria-label={`Influence ${value}, next slot opens at ${next}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, color }}>
      <span style={{ ...NUMERAL, fontSize: 17 }}>{value}</span>
      <span style={{ display: "flex", gap: 2 }}>
        {Array.from({ length: next }, (_, i) => (
          <span key={i} style={{ width: 11, height: 8, borderRadius: 1, background: i < value ? color : tint(color, 22) }} />
        ))}
      </span>
      <IconPadlock color={C.pri3} size={12} />
    </span>
  );
}
