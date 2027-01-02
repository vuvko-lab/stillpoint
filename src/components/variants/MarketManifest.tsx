/** Cards for sale as a cargo manifest: one line each, with every effect. */

import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { ZONE_ICONS } from "../atoms/icons";
import { Glyphs } from "./Glyphs";
import { tint } from "./kits";
import { MarketHeading } from "./MarketHeading";
import type { MarketVariantProps } from "./MarketNow";
import { Panel } from "./Panel";
import { PriceTag } from "./PriceTag";
import { shortParts } from "./short-parts";

export function MarketManifest({ cards, reach }: MarketVariantProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((s) => s.zoneColors);
  const columns = "26px 122px 62px 74px 62px";
  const head = { fontSize: 11, fontWeight: 600, color: C.pri3 } as const;
  return (
    <section aria-label="Cards for sale" style={{ width: 388 }}>
      <Panel tone={C.pri} size="m" style={{ padding: "3px 9px 7px" }}>
        <MarketHeading reach={reach} />
        <div style={{ display: "grid", gridTemplateColumns: columns, gap: "0 5px", ...head }}>
          <span>Req</span><span>Card</span><span>Goes to</span><span>DISP</span><span>LOG</span>
        </div>
        {cards.map((card) => {
          const reachable = card.rc <= reach;
          return (
            <div key={card.id} style={{ display: "grid", gridTemplateColumns: columns, gap: "0 5px", alignItems: "center", height: 24, borderTop: `1px solid ${tint(C.pri, 20)}`, background: reachable ? tint(C.pri, 12) : undefined }}>
              <PriceTag price={card.rc} reachable={reachable} size={24} />
              <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", color: reachable ? C.pri5 : C.pri3 }}>{card.name}</span>
              <span style={{ display: "flex", gap: 3 }}>
                {card.zones.slice(0, 4).map((id) => {
                  const Icon = ZONE_ICONS[id];
                  return <Icon key={id} color={zoneColors[id]} size={14} />;
                })}
              </span>
              <span style={{ display: "flex", overflow: "hidden" }}><Glyphs parts={shortParts(card.disp)} size={14} /></span>
              <span style={{ display: "flex", overflow: "hidden" }}><Glyphs parts={shortParts(card.logE)} size={14} /></span>
            </div>
          );
        })}
      </Panel>
    </section>
  );
}
