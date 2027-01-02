/** One zone variant as a faction, a common zone and the Docks. */

import type { ComponentType } from "react";
import { useSettingsStore } from "../../stores/settings-store";
import type { KitId } from "./kits";
import { SLOTS, ZONE_BLOCKS } from "./registry";
import { CORPORATE, DOCKS, OPEN_MARKET, WORKSHOP } from "./sample";
import type { SlotVariantProps } from "./slot-look";
import { VariantSheet } from "./VariantSheet";
import type { ZoneVariantProps } from "./ZoneNow";

/** The slot each zone variant was drawn around. */
const OWN_SLOT = { now: "now", spine: "ticket", sign: "socket", building: "bay" } as const;

interface ZoneSheetProps {
  variant: keyof typeof ZONE_BLOCKS;
  slot?: keyof typeof SLOTS;
  kit?: KitId;
  /** Replaces the variant's name and note, for a zone shown with another slot. */
  title?: { name: string; note: string };
}

export function ZoneSheet({ variant, slot, kit = "now", title }: ZoneSheetProps) {
  const colors = useSettingsStore((s) => s.zoneColors);
  const { view } = ZONE_BLOCKS[variant];
  const { name, note } = title ?? ZONE_BLOCKS[variant];
  const Zone: ComponentType<ZoneVariantProps> = view;
  const Slot: ComponentType<SlotVariantProps> = SLOTS[slot ?? OWN_SLOT[variant]].view;
  return (
    <VariantSheet kit={kit} name={name} note={note} width={560}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "20px 24px" }}>
        {[CORPORATE, WORKSHOP, OPEN_MARKET, DOCKS].map((zone) => (
          <Zone key={zone.id} zone={zone} color={colors[zone.id]}>
            {zone.slots.map((each) => <Slot key={each.name} slot={each} zone={zone.id} color={colors[zone.id]} />)}
          </Zone>
        ))}
      </div>
    </VariantSheet>
  );
}
