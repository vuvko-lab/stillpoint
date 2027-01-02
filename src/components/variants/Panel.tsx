/** The one surface every variant is built on: kit corners, edge and fill. */

import type { CSSProperties, ReactNode } from "react";
import { corner, tint } from "./kits";

interface PanelProps {
  /** Edge colour. */
  tone: string;
  size?: "s" | "m" | "l";
  strong?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}

const TICKS: CSSProperties[] = [
  { top: -2, left: -2, borderWidth: "2px 0 0 2px" },
  { top: -2, right: -2, borderWidth: "2px 2px 0 0" },
  { bottom: -2, left: -2, borderWidth: "0 0 2px 2px" },
  { bottom: -2, right: -2, borderWidth: "0 2px 2px 0" },
];

export function Panel({ tone, size = "m", strong = false, style, children }: PanelProps) {
  return (
    <div
      style={{
        position: "relative",
        boxSizing: "border-box",
        background: "var(--v-fill)",
        border: `var(${strong ? "--v-bw-strong" : "--v-bw"}) solid ${tint(tone, strong ? 100 : "var(--v-line)")}`,
        boxShadow: "var(--v-raise)",
        ...corner(size),
        ...style,
      }}
    >
      {TICKS.map((place, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            display: "var(--v-ticks)",
            position: "absolute",
            width: 7,
            height: 7,
            borderStyle: "solid",
            borderColor: tone,
            pointerEvents: "none",
            ...place,
          }}
        />
      ))}
      {children}
    </div>
  );
}
