/** Cards for sale as in the prototype: names and prices in a list. */

import type { Card } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Diamond } from "../atoms/Diamond";
import { corner } from "./kits";

export interface MarketVariantProps {
  cards: Card[];
  /** Req that logging the hand now would give. */
  reach: number;
  /** True on the full board, where space is short. */
  onBoard?: boolean;
}

export function MarketNow({ cards, reach }: MarketVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Cards for sale" style={{ width: 312, boxSizing: "border-box", padding: 8, background: `${C.bg}e6`, border: `1px solid ${C.pri}44`, ...corner("m") }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11 }}>
        <b>CARDS FOR SALE</b>
        <span style={{ color: C.pri3 }}>green: affordable if you LOG now</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
        {cards.map((card, i) => (
          <div key={card.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gridColumn: i === 4 ? "1 / -1" : undefined, height: 23, padding: "0 2px 0 6px", border: `1px solid ${card.rc <= reach ? C.ok1 : C.pri + "55"}`, fontSize: 11, fontWeight: 600, ...corner("s") }}>
            {card.name}
            <Diamond value={card.rc} size={17} />
          </div>
        ))}
      </div>
    </section>
  );
}
