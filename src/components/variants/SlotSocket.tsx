/**
 * Slot as a round socket pinned to the map. The reward is the face, the price
 * is a tag on its rim, and the name sits under it like a place name.
 */

import { usePalette } from "../../stores/settings-store";
import { IconPadlock, type FactionKey } from "../atoms/icons";
import { GateBadge, GATE_RED } from "./GateBadge";
import { Glyphs, IconSpanner, REPAIR_COLOR } from "./Glyphs";
import { corner, tint } from "./kits";
import { HATCH, slotEdge, slotGlow, slotLabel, type SlotVariantProps } from "./slot-look";

export const SOCKET_W = 104;

export function SlotSocket({ slot, zone, color }: SlotVariantProps) {
  const C = usePalette();
  const { status } = slot;
  const shut = status === "closed";
  return (
    <div role="group" aria-label={slotLabel(slot)} style={{ width: SOCKET_W, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative" }}>
        <div
          style={{
            width: 66,
            height: 66,
            boxSizing: "border-box",
            borderRadius: 33,
            paddingBottom: slot.cost.length && status !== "taken" && !shut ? 14 : 0,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: slotEdge(slot, color).replace("2px", "3px"),
            boxShadow: `${slotGlow(slot, color) === "none" ? "" : `${slotGlow(slot, color)}, `}0 0 0 4px ${tint(C.bg, 70)}`,
            background: shut ? `${HATCH}, ${C.bg}` : status === "taken" ? color : status === "target" ? `linear-gradient(${tint(color, 24)}, ${tint(color, 24)}), ${C.bg}` : C.bg,
          }}
        >
          {status === "taken" ? (
            <span style={{ fontSize: 15, fontWeight: 800, color: C.bg }}>{slot.takenBy?.name}</span>
          ) : shut ? (
            <IconPadlock color={GATE_RED} size={26} />
          ) : (
            <span style={{ opacity: status === "gated" ? 0.5 : 1 }}>
              <Glyphs parts={slot.reward} size={slot.reward.length > 1 ? 16 : 23} />
            </span>
          )}
        </div>
        {slot.cost.length > 0 && (status !== "taken" && status !== "closed") && (
          <span style={{ position: "absolute", left: "50%", top: 46, transform: "translateX(-50%)", padding: "3px 6px", background: "#4a2f35", border: "1px solid #e8944a88", ...corner("s") }}>
            <Glyphs parts={slot.cost} size={14} />
          </span>
        )}
        {slot.site && (
          <span style={{ position: "absolute", top: -4, right: -8, padding: 4, borderRadius: 12, background: REPAIR_COLOR, border: `2px solid ${C.bg}` }}>
            <IconSpanner color={C.bg} size={13} />
          </span>
        )}
      </div>
      <div style={{ marginTop: 9, fontSize: 12, fontWeight: 600, lineHeight: "15px", textAlign: "center", color: shut ? C.err2 : C.pri5, textShadow: `0 0 5px ${C.bg}, 0 0 5px ${C.bg}` }}>
        {status === "gated" ? <GateBadge faction={zone as FactionKey} need={slot.gate ?? 0} /> : slot.name}
      </div>
    </div>
  );
}
