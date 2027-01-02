/** Spends Corporate influence to make Hale drop her move. */

import { useSettingsStore } from "../../stores/settings-store";
import { IconFaction } from "../atoms/icons";
import { corner, DISPLAY, NUMERAL } from "./kits";

interface CallOffButtonProps {
  cost: number;
  /** Text and edge colour, for light surfaces. */
  ink?: string;
}

export function CallOffButton({ cost, ink }: CallOffButtonProps) {
  const corp = useSettingsStore((s) => s.zoneColors.corp);
  const color = ink ?? corp;
  return (
    <button type="button" style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 30, padding: "0 11px", cursor: "pointer", whiteSpace: "nowrap", fontSize: 13, fontWeight: 700, color, background: ink ? "transparent" : `${corp}26`, border: `2px solid ${color}`, ...DISPLAY, ...corner("s") }}>
      Call off <IconFaction faction="corp" color={color} size={15} />
      <span style={NUMERAL}>{cost}</span>
    </button>
  );
}
