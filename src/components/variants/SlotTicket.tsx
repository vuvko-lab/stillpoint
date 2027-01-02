/**
 * Slot as one work order: its name on top, and an arrow-shaped price that
 * points at what you get.
 */

import { usePalette } from "../../stores/settings-store";
import { IconPadlock, type FactionKey } from "../atoms/icons";
import { GateBadge, GATE_RED } from "./GateBadge";
import { Glyphs, IconSpanner, REPAIR_COLOR } from "./Glyphs";
import { corner, tint } from "./kits";
import { HATCH, slotEdge, slotGlow, slotLabel, type SlotVariantProps } from "./slot-look";

export const TICKET_W = 133;

export function SlotTicket({ slot, zone, color }: SlotVariantProps) {
  const C = usePalette();
  const { status } = slot;
  const shut = status === "closed";
  const dim = status === "gated" ? 0.5 : 1;
  return (
    <div role="group" aria-label={slotLabel(slot)} style={{ position: "relative", width: TICKET_W }}>
      <div
        style={{
          display: "flex",
          height: 54,
          boxSizing: "border-box",
          overflow: "hidden",
          border: slotEdge(slot, color),
          boxShadow: slotGlow(slot, color),
          background: shut ? `${HATCH}, ${C.bg}` : status === "target" ? `linear-gradient(${tint(color, 20)}, ${tint(color, 20)}), ${C.bg}` : status === "taken" ? `linear-gradient(${tint(color, 26)}, ${tint(color, 26)}), ${C.bg}` : "#0a0a38",
          ...corner("m"),
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ padding: slot.site ? "2px 0 0 6px" : "2px 8px 0", fontSize: 12, fontWeight: 600, letterSpacing: slot.site ? "-0.02em" : undefined, lineHeight: "17px", whiteSpace: "nowrap", color: shut ? C.err2 : C.pri5, opacity: dim }}>{slot.name}</div>
          <div style={{ display: "flex", height: 29, alignItems: "center", opacity: dim }}>
            {status === "taken" ? (
              <span style={{ padding: "0 8px", fontSize: 15, fontWeight: 800, color }}>✓ {slot.takenBy?.name}</span>
            ) : shut ? (
              <span style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 8px", fontSize: 13, fontWeight: 700, color: C.err2 }}>
                <IconPadlock color={GATE_RED} size={15} /> Closed
              </span>
            ) : (
              <>
                {slot.cost.length > 0 && (
                  <span
                    style={{
                      display: "flex",
                      height: 27,
                      alignItems: "center",
                      padding: "0 14px 0 8px",
                      background: "rgba(232,148,74,0.3)",
                      clipPath: "polygon(0 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 0 100%)",
                    }}
                  >
                    <Glyphs parts={slot.cost} size={16} />
                  </span>
                )}
                <span style={{ display: "flex", flex: 1, justifyContent: "center" }}>
                  <Glyphs parts={slot.reward} size={slot.cost.length > 1 || slot.reward.length > 1 ? 18 : 21} />
                </span>
              </>
            )}
          </div>
        </div>
        {slot.site && (
          <span style={{ display: "flex", width: 24, alignItems: "center", justifyContent: "center", background: REPAIR_COLOR }}>
            <IconSpanner color={C.bg} size={17} />
          </span>
        )}
      </div>
      {status === "gated" && (
        <span style={{ position: "absolute", right: 5, top: -15 }}>
          <GateBadge faction={zone as FactionKey} need={slot.gate ?? 0} />
        </span>
      )}
    </div>
  );
}
