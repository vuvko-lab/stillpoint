/** Slot as in the prototype: a caption over a cost and reward box. */

import { usePalette } from "../../stores/settings-store";
import { IconPadlock, type FactionKey } from "../atoms/icons";
import { GateBadge, GATE_RED } from "./GateBadge";
import { Glyphs, REPAIR_COLOR } from "./Glyphs";
import { corner } from "./kits";
import { COST_TINT, slotEdge, slotGlow, slotLabel, type SlotVariantProps } from "./slot-look";

export function SlotNow({ slot, zone, color }: SlotVariantProps) {
  const C = usePalette();
  const { status } = slot;
  return (
    <div role="group" aria-label={slotLabel(slot)} style={{ width: 140, ...corner("m"), outline: slot.site ? `2px solid ${REPAIR_COLOR}` : undefined, outlineOffset: 2 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 600, lineHeight: "18px", color: C.pri3 }}>
        <span style={{ whiteSpace: "nowrap" }}>{slot.name}</span>
        {status === "gated" && <GateBadge faction={zone as FactionKey} need={slot.gate ?? 0} />}
      </div>
      <div style={{ display: "flex", height: 36, overflow: "hidden", border: slotEdge(slot, color), boxShadow: slotGlow(slot, color), background: status === "taken" ? `${color}20` : `${C.bg}dd`, ...corner("m") }}>
        {status === "taken" || status === "closed" ? (
          <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", gap: 4, fontSize: 12, fontWeight: 700, color: status === "taken" ? color : GATE_RED }}>
            {status === "taken" ? `✓ ${slot.takenBy?.name}` : <><IconPadlock color={GATE_RED} size={13} /> Closed by Hale</>}
          </span>
        ) : (
          <>
            <span style={{ display: "flex", minWidth: 38, padding: "0 4px", alignItems: "center", justifyContent: "center", background: slot.cost.length ? COST_TINT : undefined, opacity: status === "gated" ? 0.5 : 1 }}>
              <Glyphs parts={slot.cost} size={17} />
            </span>
            <span style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", opacity: status === "gated" ? 0.5 : 1 }}>
              <Glyphs parts={slot.site ? [...slot.reward, ["V"]] : slot.reward} size={17} />
            </span>
          </>
        )}
      </div>
    </div>
  );
}
