/**
 * Diamond badge — used for Requisition values and card overhead. The
 * inner span counter-rotates so the content reads upright inside the
 * rotated outer square.
 */

import type { ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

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
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        fontSize: fs(size * 0.55),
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
