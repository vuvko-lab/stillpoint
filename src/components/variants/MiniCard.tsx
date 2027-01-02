/**
 * The game's card at shelf size. Same order as the full card: name,
 * zone icons and price over the art, then DISP and LOG.
 */

import type { Card } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CardArt } from "../atoms/CardArt";
import { ZONE_ICONS } from "../atoms/icons";
import { Glyphs } from "./Glyphs";
import { PriceTag } from "./PriceTag";
import { shortParts } from "./short-parts";

export const MINI_W = 84;
export const MINI_H = 118;

interface MiniCardProps {
  card: Card;
  reachable: boolean;
}

export function MiniCard({ card, reachable }: MiniCardProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((s) => s.zoneColors);
  const row = { display: "flex", alignItems: "center", gap: 4, height: 20, padding: "0 5px", overflow: "hidden" } as const;
  const tag = { fontSize: 10, fontWeight: 700, letterSpacing: "0.04em", color: C.pri3 } as const;
  return (
    <div style={{ position: "relative", width: MINI_W, height: MINI_H, boxSizing: "border-box", overflow: "hidden", borderRadius: 8, border: `2px solid ${reachable ? C.pri : C.bd}`, background: C.bg2, boxShadow: reachable ? `0 0 12px ${C.pri}55` : "none" }}>
      <div style={{ position: "absolute", inset: 0, opacity: reachable ? 1 : 0.55 }}>
        <CardArt card={{ ...card, id: `mini-${card.id}` }} palette={C} zoneColors={zoneColors} />
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ padding: "4px 4px 8px 6px", background: `linear-gradient(${C.bg}ee 55%, transparent)`, fontSize: /\S{11}/.test(card.name) ? 11 : 12, fontWeight: 700, letterSpacing: /\S{11}/.test(card.name) ? "-0.03em" : undefined, lineHeight: "13px" }}>
          {card.name}
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", gap: 3, padding: "0 3px 3px 5px" }}>
          <span style={{ display: "flex", flexWrap: "wrap", gap: 2, width: 36 }}>
          {card.zones.slice(0, 4).map((id) => {
            const Icon = ZONE_ICONS[id];
            return (
              <span key={id} style={{ display: "flex", padding: 1, borderRadius: 3, background: `${C.bg}cc`, border: `1px solid ${zoneColors[id]}99` }}>
                <Icon color={zoneColors[id]} size={13} />
              </span>
            );
          })}
          </span>
          <span style={{ marginLeft: "auto", marginBottom: -2 }}>
            <PriceTag price={card.rc} reachable={reachable} size={27} />
          </span>
        </div>
        <div style={{ ...row, background: `${C.tn2}ee` }}>
          <span style={tag}>{card.disp.includes("=>") ? "D" : "DISP"}</span>
          <Glyphs parts={shortParts(card.disp)} size={card.disp.includes("=>") ? 13 : 14} />
        </div>
        <div style={{ ...row, background: `${C.tn0}f4` }}>
          <span style={tag}>LOG</span>
          <Glyphs parts={shortParts(card.logE)} size={14} />
        </div>
      </div>
    </div>
  );
}
