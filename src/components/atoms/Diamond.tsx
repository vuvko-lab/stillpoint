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
  color,
}: DiamondProps) {
  const C = usePalette();
  const BASE = 19;
  const innerSize = size * 0.8;
  const fontSize = `calc(var(--fs-base) * ${(innerSize / BASE).toFixed(4)})`;
  const accent = bg ?? C.pri;
  const textColor = color ?? accent;

  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^-?\d+$/.test(value)
        ? parseInt(value, 10)
        : null;
  const showOutside = numeric !== null && Math.abs(numeric) >= 10;

  const shape = (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        fontSize,
        fontWeight: 700,
        color: textColor,
        background: "transparent",
        border: `1.5px solid ${accent}`,
        transform: "rotate(45deg)",
        borderRadius: 3,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {!showOutside && (
        <span style={{ transform: "rotate(-45deg)" }}>{value}</span>
      )}
    </span>
  );

  if (!showOutside) return shape;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
      }}
    >
      {shape}
      <span
        style={{
          fontSize,
          fontWeight: 700,
          color: textColor,
          lineHeight: 1,
        }}
      >
        {numeric}
      </span>
    </span>
  );
}
