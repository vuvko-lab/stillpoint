/**
 * Slot as a card-shaped bay. It is the shape of the thing you put in it, and
 * once filled it shows that card's own art.
 */

import type { GlyphPart } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { CardArt } from "../atoms/CardArt";
import { IconPadlock, type FactionKey } from "../atoms/icons";
import { GateBadge, GATE_RED } from "./GateBadge";
import { Glyphs, IconSpanner, REPAIR_COLOR } from "./Glyphs";
import { corner, tint } from "./kits";
import { HATCH, slotEdge, slotGlow, slotLabel, type SlotVariantProps } from "./slot-look";

export const BAY_W = 88;

interface SlotBayProps extends SlotVariantProps {
  /** Show the repair bonus beside the reward instead of on the corner. */
  repairInside?: boolean;
}

export function SlotBay({ slot, zone, color, repairInside = false }: SlotBayProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((s) => s.zoneColors);
  const { status } = slot;
  const shut = status === "closed";
  const reward: GlyphPart[] = repairInside && slot.site ? [...slot.reward, ["V"]] : slot.reward;
  return (
    <div role="group" aria-label={slotLabel(slot)} style={{ position: "relative", width: BAY_W }}>
      <div
        style={{
          position: "relative",
          height: 72,
          boxSizing: "border-box",
          overflow: "hidden",
          border: slotEdge(slot, color),
          boxShadow: status === "target" ? slotGlow(slot, color) : "inset 0 5px 12px rgba(0,0,20,0.9)",
          background: shut ? HATCH : status === "target" ? tint(color, 16) : "rgba(2,2,30,0.9)",
          ...corner("m"),
        }}
      >
        {status === "taken" && slot.takenBy ? (
          <>
            <div style={{ position: "absolute", inset: 0 }}>
              <CardArt card={{ ...slot.takenBy, id: `bay-${slot.takenBy.id}` }} palette={C} zoneColors={zoneColors} />
            </div>
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "10px 0 3px", textAlign: "center", fontSize: 13, fontWeight: 700, background: `linear-gradient(transparent, ${C.bg} 70%)` }}>
              {slot.takenBy.name}
            </span>
          </>
        ) : shut ? (
          <span style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>
            <IconPadlock color={GATE_RED} size={30} />
          </span>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", height: "100%", opacity: status === "gated" ? 0.5 : 1 }}>
            {slot.cost.length > 0 && (
              <span style={{ display: "flex", justifyContent: "center", padding: "3px 0", background: "rgba(232,148,74,0.26)" }}>
                <Glyphs parts={slot.cost} size={15} />
              </span>
            )}
            <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>
              <Glyphs parts={reward} size={reward.length > 1 ? 21 : 27} />
            </span>
          </div>
        )}
      </div>
      {slot.site && !repairInside && (
        <span style={{ position: "absolute", top: -6, right: -6, padding: 4, background: REPAIR_COLOR, border: `2px solid ${C.bg}`, ...corner("s") }}>
          <IconSpanner color={C.bg} size={14} />
        </span>
      )}
      <div style={{ paddingTop: 4, fontSize: 12, fontWeight: 600, lineHeight: "14px", textAlign: "center", color: shut ? C.err2 : C.pri5 }}>
        {status === "gated" ? <GateBadge faction={zone as FactionKey} need={slot.gate ?? 0} /> : slot.name}
      </div>
    </div>
  );
}
