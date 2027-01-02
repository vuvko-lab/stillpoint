/** Frame for one variant on its own: a name, what it does, then the thing. */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { KitScope } from "./KitScope";
import { DISPLAY, type KitId } from "./kits";

interface VariantSheetProps {
  kit: KitId;
  name: string;
  note: string;
  width: number;
  children: ReactNode;
}

export function VariantSheet({ kit, name, note, width, children }: VariantSheetProps) {
  const C = usePalette();
  return (
    <KitScope kit={kit} style={{ width, boxSizing: "border-box", padding: "22px 24px 26px", background: "#0a1a38" }}>
      <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, lineHeight: 1.2, ...DISPLAY }}>{name}</h2>
      <p style={{ margin: "4px 0 20px", fontSize: 14, lineHeight: 1.4, color: C.pri3 }}>{note}</p>
      {children}
    </KitScope>
  );
}
