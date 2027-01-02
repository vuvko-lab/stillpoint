/**
 * The settled treatment for influence-gated slots: lock on red, then the
 * faction and the influence it asks for. Same in every slot variant.
 */

import { useSettingsStore } from "../../stores/settings-store";
import { IconFaction, IconPadlock, type FactionKey } from "../atoms/icons";
import { corner, NUMERAL } from "./kits";

export const GATE_RED = "#d94a4a";

interface GateBadgeProps {
  faction: FactionKey;
  need: number;
}

export function GateBadge({ faction, need }: GateBadgeProps) {
  const color = useSettingsStore((s) => s.zoneColors[faction]);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        overflow: "hidden",
        background: "#1d1e44",
        border: `1px solid ${color}88`,
        lineHeight: 1,
        ...corner("s"),
      }}
    >
      <span style={{ display: "flex", padding: "3px 4px", background: `${GATE_RED}55` }}>
        <IconPadlock color="#ff8a8a" size={13} />
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 2, padding: "2px 5px 2px 4px", color, fontSize: 13, ...NUMERAL }}>
        <IconFaction faction={faction} color={color} size={13} />≥{need}
      </span>
    </span>
  );
}
