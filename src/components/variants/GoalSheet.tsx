/** One goal variant, early in the contract and one repair from done. */

import type { ComponentType } from "react";
import { usePalette } from "../../stores/settings-store";
import type { GoalVariantProps } from "./GoalNow";
import type { KitId } from "./kits";
import { GOALS } from "./registry";
import { CONTRACT } from "./sample";
import { VariantSheet } from "./VariantSheet";

const MOMENTS = [
  { caption: "Cycle 2, on time", ...CONTRACT },
  { caption: "Last cycle, one to go", ...CONTRACT, done: 7, cycle: 5, pace: 1 },
];

interface GoalSheetProps {
  variant: keyof typeof GOALS;
  kit?: KitId;
}

export function GoalSheet({ variant, kit = "now" }: GoalSheetProps) {
  const C = usePalette();
  const { name, note, view } = GOALS[variant];
  const Goal: ComponentType<GoalVariantProps> = view;
  return (
    <VariantSheet kit={kit} name={name} note={note} width={420}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        {MOMENTS.map(({ caption, ...moment }) => (
          <div key={caption} style={{ textAlign: "center" }}>
            <Goal {...moment} />
            <div style={{ marginTop: 10, fontSize: 13, color: C.pri3 }}>{caption}</div>
          </div>
        ))}
      </div>
    </VariantSheet>
  );
}
