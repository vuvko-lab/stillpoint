/** One way of showing the cards for sale. */

import type { ComponentType } from "react";
import type { KitId } from "./kits";
import type { MarketVariantProps } from "./MarketNow";
import { MARKETS } from "./registry";
import { FOR_SALE, REQ_REACH } from "./sample";
import { VariantSheet } from "./VariantSheet";

interface MarketSheetProps {
  variant: keyof typeof MARKETS;
  kit?: KitId;
  /** Req the player could spend now. */
  reach?: number;
}

export function MarketSheet({ variant, kit = "now", reach = REQ_REACH }: MarketSheetProps) {
  const { name, note, view } = MARKETS[variant];
  const Market: ComponentType<MarketVariantProps> = view;
  return (
    <VariantSheet kit={kit} name={name} note={note} width={560}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Market cards={FOR_SALE} reach={reach} />
      </div>
    </VariantSheet>
  );
}
