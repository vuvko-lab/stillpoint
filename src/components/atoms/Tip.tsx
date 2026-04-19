/**
 * Viewport-aware delayed tooltip. Renders children as-is when `tip` is
 * empty. Flips below the target when there's <80px of space above.
 *
 * Kept as an atom because it holds only local UI state (hover timer,
 * show/hide, computed position) — no game state or data dependencies.
 */

import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { usePalette } from "../../stores/settings-store";

interface TipProps {
  tip?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
  block?: boolean;
  wide?: boolean;
}

interface TipPos {
  x: number;
  y: number;
  flip: boolean;
}

export function Tip({
  tip,
  children,
  style = {},
  block = false,
  wide = false,
}: TipProps) {
  const C = usePalette();
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState<TipPos>({ x: 0, y: 0, flip: false });
  const timerRef = useRef<number | null>(null);

  const onEnter = (e: React.MouseEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(140, Math.min(window.innerWidth - 140, r.left + r.width / 2));
    const flip = r.top < 80;
    const y = flip ? r.bottom + 6 : r.top - 6;
    timerRef.current = window.setTimeout(() => {
      setPos({ x, y, flip });
      setShow(true);
    }, 350);
  };
  const onLeave = () => {
    if (timerRef.current != null) clearTimeout(timerRef.current);
    setShow(false);
  };

  if (!tip)
    return (
      <span style={{ display: block ? "block" : "inline-flex", ...style }}>
        {children}
      </span>
    );

  return (
    <span
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        position: "relative",
        display: block ? "block" : "inline-flex",
        ...style,
      }}
    >
      {children}
      {show && (
        <span
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y,
            transform: pos.flip ? "translate(-50%,0)" : "translate(-50%,-100%)",
            padding: wide ? "10px 12px" : "5px 10px",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            lineHeight: 1.4,
            background: C.bg2,
            border: `1px solid ${C.pri}55`,
            color: C.pri5,
            boxShadow: `0 4px 16px ${C.bg}cc`,
            zIndex: 999,
            pointerEvents: "none",
            maxWidth: wide ? 340 : 260,
            whiteSpace: "normal",
            textAlign: "left",
          }}
        >
          {tip}
        </span>
      )}
    </span>
  );
}
