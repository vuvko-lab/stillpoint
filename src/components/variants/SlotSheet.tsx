/** One slot variant in all six states. */

import type { ComponentType } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import type { KitId } from "./kits";
import { SLOTS } from "./registry";
import { SLOT_STATES } from "./sample";
import type { SlotVariantProps } from "./slot-look";
import { VariantSheet } from "./VariantSheet";

interface SlotSheetProps {
  variant: keyof typeof SLOTS;
  kit?: KitId;
}

export function SlotSheet({ variant, kit = "now" }: SlotSheetProps) {
  const C = usePalette();
  const colors = useSettingsStore((s) => s.zoneColors);
  const { name, note, view } = SLOTS[variant];
  const Slot: ComponentType<SlotVariantProps> = view;
  return (
    <VariantSheet kit={kit} name={name} note={note} width={560}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "26px 12px" }}>
        {SLOT_STATES.map(({ caption, zone, slot }) => (
          <div key={caption} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Slot slot={slot} zone={zone} color={colors[zone]} />
            <span style={{ fontSize: 13, color: C.pri3 }}>{caption}</span>
          </div>
        ))}
      </div>
    </VariantSheet>
  );
}
