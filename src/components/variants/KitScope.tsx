/** Applies a style kit to everything inside it. */

import type { CSSProperties, ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { KITS, type KitId } from "./kits";

interface KitScopeProps {
  kit: KitId;
  children: ReactNode;
  style?: CSSProperties;
}

export function KitScope({ kit, children, style }: KitScopeProps) {
  const C = usePalette();
  return (
    <div
      data-kit={kit}
      style={{
        ...(KITS[kit].vars as CSSProperties),
        ["--fs-base" as keyof CSSProperties]: "19px",
        fontFamily: "var(--v-body)",
        color: C.pri5,
        lineHeight: 1.3,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
