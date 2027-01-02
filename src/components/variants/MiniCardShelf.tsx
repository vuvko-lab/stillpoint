/** Cards for sale as real cards, small, on a shelf that is always in view. */

import { usePalette } from "../../stores/settings-store";
import { MarketHeading } from "./MarketHeading";
import type { MarketVariantProps } from "./MarketNow";
import { MiniCard } from "./MiniCard";
import { Panel } from "./Panel";

export function MiniCardShelf({ cards, reach }: MarketVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Cards for sale" style={{ width: "max-content" }}>
      <Panel tone={C.pri} size="m" style={{ padding: "2px 8px 8px" }}>
        <MarketHeading reach={reach} />
        <div style={{ display: "flex", gap: 4 }}>
          {cards.map((card, i) => (
            <div key={card.id} style={{ marginLeft: i === cards.length - 1 ? 4 : 0 }}>
              <MiniCard card={card} reachable={card.rc <= reach} />
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
}
