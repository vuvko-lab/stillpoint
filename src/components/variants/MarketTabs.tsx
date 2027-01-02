/**
 * Cards for sale as the top edge of each card, stacked like a hand seen from
 * above. Keeps the card's art and colours in the space of a list.
 */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CardArt } from "../atoms/CardArt";
import { ZONE_ICONS } from "../atoms/icons";
import { Glyphs } from "./Glyphs";
import { MarketHeading } from "./MarketHeading";
import type { MarketVariantProps } from "./MarketNow";
import { PriceTag } from "./PriceTag";
import { shortParts } from "./short-parts";

export function MarketTabs({ cards, reach }: MarketVariantProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((s) => s.zoneColors);
  return (
    <section aria-label="Cards for sale" style={{ width: 312 }}>
      <MarketHeading reach={reach} />
      {cards.map((card, i) => {
        const reachable = card.rc <= reach;
        return (
          <div key={card.id} style={{ position: "relative", height: i === cards.length - 1 ? 31 : 36, marginTop: i ? -6 : 0, marginLeft: reachable ? 0 : 16, boxSizing: "border-box", overflow: "hidden", borderRadius: "9px 9px 0 0", border: `2px solid ${reachable ? C.pri : C.bd}`, borderBottomWidth: 0, background: C.bg2, boxShadow: `0 -3px 8px ${C.bg}` }}>
            <div style={{ position: "absolute", inset: 0, opacity: reachable ? 0.95 : 0.4 }}>
              <CardArt card={{ ...card, id: `tab-${card.id}` }} palette={C} zoneColors={zoneColors} />
            </div>
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 7, height: 29, padding: "0 6px 0 4px", background: `linear-gradient(90deg, ${C.bg}ee 45%, ${C.bg}99)` }}>
              <PriceTag price={card.rc} reachable={reachable} size={25} />
              <span style={{ flex: 1, fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", color: reachable ? C.pri5 : C.pri3 }}>{card.name}</span>
              <span style={{ display: "flex", gap: 2 }}>
                {card.zones.slice(0, 3).map((id) => {
                  const Icon = ZONE_ICONS[id];
                  return <Icon key={id} color={zoneColors[id]} size={15} />;
                })}
              </span>
              <span style={{ display: "flex", minWidth: 76, justifyContent: "flex-end" }}>
                <Glyphs parts={shortParts(card.disp.length ? card.disp : card.logE)} size={15} />
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
