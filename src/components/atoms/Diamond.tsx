/**
 * Diamond badge — used for Requisition values and card overhead. The
 * inner span counter-rotates so the content reads upright inside the
 * rotated outer square.
 */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";

interface DiamondProps {
  value: ReactNode;
  size?: number;
  bg?: string;
  color?: string;
}

export function Diamond({
  value,
  size = 20,
  bg,
  color = "#fff",
}: DiamondProps) {
  const C = usePalette();
  const BASE = 19;
  const innerSize = size * 0.55;
  const fontSize = `calc(var(--fs-base) * ${(innerSize / BASE).toFixed(4)})`;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        fontSize,
        fontWeight: 700,
        color,
        background: bg ?? C.info0,
        transform: "rotate(45deg)",
        borderRadius: 3,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      <span style={{ transform: "rotate(-45deg)" }}>{value}</span>
    </span>
  );
}
