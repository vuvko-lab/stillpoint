/** Req price in the card's diamond. Lit when this cycle's Req can pay it. */

import { usePalette } from "../../stores/settings-store";
import { NUMERAL } from "./kits";

interface PriceTagProps {
  price: number;
  reachable: boolean;
  size?: number;
}

export function PriceTag({ price, reachable, size = 24 }: PriceTagProps) {
  const C = usePalette();
  return (
    <span role="img" aria-label={`${price} Req${reachable ? "" : ", out of reach"}`} style={{ position: "relative", display: "inline-flex", width: size, height: size, flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
      <span style={{ position: "absolute", inset: size * 0.14, transform: "rotate(45deg)", borderRadius: 2, border: `2px solid ${reachable ? C.pri : C.muted}`, background: reachable ? C.pri : C.bg }} />
      <span style={{ position: "relative", fontSize: size * 0.58, color: reachable ? C.bg : C.pri3, ...NUMERAL }}>{price}</span>
    </span>
  );
}
