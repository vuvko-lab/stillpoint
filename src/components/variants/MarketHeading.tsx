/** Title for the cards on offer, with what logging now would let you spend. */

import { usePalette } from "../../stores/settings-store";
import { IconReq } from "../atoms/icons";
import { DISPLAY, NUMERAL } from "./kits";

interface MarketHeadingProps {
  reach: number;
}

export function MarketHeading({ reach }: MarketHeadingProps) {
  const C = usePalette();
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 24, marginBottom: 4 }}>
      <span style={{ fontSize: 15, fontWeight: 700, ...DISPLAY }}>Cards for sale</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: C.pri }}>
        LOG now: <IconReq color={C.pri} size={15} />
        <span style={{ ...NUMERAL, fontSize: 16 }}>{reach}</span>
      </span>
    </div>
  );
}
