/** One way of showing what Hale does next. */

import type { ComponentType } from "react";
import type { AuditorVariantProps } from "./AuditorNow";
import type { KitId } from "./kits";
import { AUDITORS } from "./registry";
import { CONTRACT, HALE } from "./sample";
import { VariantSheet } from "./VariantSheet";

interface AuditorSheetProps {
  variant: keyof typeof AUDITORS;
  kit?: KitId;
}

export function AuditorSheet({ variant, kit = "now" }: AuditorSheetProps) {
  const { name, note, view } = AUDITORS[variant];
  const Auditor: ComponentType<AuditorVariantProps> = view;
  return (
    <VariantSheet kit={kit} name={name} note={note} width={420}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Auditor headline={HALE.headline} zone={HALE.zone} lands={HALE.cycle} cycle={CONTRACT.cycle} cycles={CONTRACT.cycles} callOff={HALE.callOff} />
      </div>
    </VariantSheet>
  );
}
