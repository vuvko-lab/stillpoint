/**
 * Inline gear icon that opens the native color picker on click. The
 * hidden `<input type="color">` is the actual control; the gear is
 * purely visual. `onChange` receives the zone id and new hex value.
 */

import { useRef } from "react";
import type { HexColor } from "../../lib/colors";
import { fs } from "../../lib/fs";

interface ZoneColorPickerProps {
  zoneId: string;
  currentColor: HexColor;
  onChange: (zoneId: string, color: HexColor) => void;
}

export function ZoneColorPicker({
  zoneId,
  currentColor,
  onChange,
}: ZoneColorPickerProps) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        cursor: "pointer",
      }}
      onClick={(e) => {
        e.stopPropagation();
        ref.current?.click();
      }}
    >
      <span
        style={{
          fontSize: fs("base"),
          lineHeight: 1,
          display: "inline-block",
          color: currentColor,
          opacity: 0.7,
          transform: "translateY(-0.08em)",
          transition: "opacity 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "1";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "0.7";
        }}
      >
        ⚙
      </span>
      <input
        ref={ref}
        type="color"
        value={currentColor}
        onChange={(e) => onChange(zoneId, e.target.value as HexColor)}
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          opacity: 0,
          overflow: "hidden",
        }}
      />
    </span>
  );
}
