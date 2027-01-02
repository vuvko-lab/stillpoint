/** Cards for sale as in the released game: its own MarketCardEntry, unchanged, in three columns. */

import { usePalette } from "../../stores/settings-store";
import { MarketCardEntry } from "../organisms/MarketCardEntry";
import { MarketHeading } from "./MarketHeading";
import type { MarketVariantProps } from "./MarketNow";
import { Panel } from "./Panel";

/** Full size, the two rows would cover Docks and push Hale off the board. */
const BOARD_ZOOM = 0.75;

export function MarketReleased({ cards, reach, onBoard = false }: MarketVariantProps) {
  const C = usePalette();
  return (
    <section aria-label="Cards for sale" style={{ width: "max-content", zoom: onBoard ? BOARD_ZOOM : 1 }}>
      <Panel tone={C.pri} size="m" style={{ padding: "2px 6px 6px" }}>
        <MarketHeading reach={reach} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 158px)", gap: 5 }}>
          {cards.map((card) => (
            <MarketCardEntry key={card.id} card={card} affordable={card.rc <= reach} canBuy />
          ))}
        </div>
      </Panel>
    </section>
  );
}
