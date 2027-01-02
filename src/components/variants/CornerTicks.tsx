/** Four corner ticks that can each move outwards or inwards along --x and --y. */

import type { CSSProperties } from "react";

interface CornerTicksProps {
  className?: string;
  color: string;
}

const AT = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;

export function CornerTicks({ className, color }: CornerTicksProps) {
  return AT.map(([x, y]) => (
    <span
      key={`${x}${y}`}
      aria-hidden
      className={className}
      style={{
        "--x": x,
        "--y": y,
        position: "absolute",
        [x < 0 ? "left" : "right"]: -1,
        [y < 0 ? "top" : "bottom"]: -1,
        width: 11,
        height: 11,
        boxSizing: "border-box",
        pointerEvents: "none",
        borderStyle: "solid",
        borderColor: color,
        borderWidth: `${y < 0 ? 3 : 0}px ${x > 0 ? 3 : 0}px ${y > 0 ? 3 : 0}px ${x < 0 ? 3 : 0}px`,
      } as CSSProperties}
    />
  ));
}
