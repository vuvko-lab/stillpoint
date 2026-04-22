/**
 * Inline keyword with a Slay-the-Spire-style hover tooltip. Looks `k`
 * up in the KEYWORDS table; falls back to plain text when the key is
 * unknown so new copy can't break the game.
 */

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { KEYWORDS } from "../../lib/game-data";
import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface KeyTipProps {
  k: string;
  children?: ReactNode;
}

interface KeyTipPos {
  x: number;
  y: number;
  flip: boolean;
}

export function KeyTip({ k, children }: KeyTipProps) {
  const C = usePalette();
  const kw = KEYWORDS[k];
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState<KeyTipPos>({ x: 0, y: 0, flip: false });
  const timerRef = useRef<number | null>(null);

  if (!kw) return <span>{children || k}</span>;

  const onEnter = (e: React.MouseEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(130, Math.min(window.innerWidth - 130, r.left + r.width / 2));
    const flip = r.top < 100;
    timerRef.current = window.setTimeout(() => {
      setPos({ x, y: flip ? r.bottom + 6 : r.top - 6, flip });
      setShow(true);
    }, 200);
  };
  const onLeave = () => {
    if (timerRef.current != null) clearTimeout(timerRef.current);
    setShow(false);
  };

  return (
    <span
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ color: kw.color, fontWeight: 700, position: "relative" }}
    >
      {children || k}
      {show && (
        <span
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y,
            transform: pos.flip ? "translate(-50%,0)" : "translate(-50%,-100%)",
            width: 220,
            padding: "10px 12px",
            borderRadius: 8,
            background: C.bg2,
            border: `1px solid ${kw.color}55`,
            boxShadow: `0 6px 24px ${C.bg}dd`,
            zIndex: 999,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: fs(13),
              fontWeight: 700,
              color: kw.color,
              marginBottom: 4,
            }}
          >
            {kw.title}
          </div>
          <div
            style={{
              fontSize: fs(12),
              lineHeight: 1.5,
              color: C.pri5,
              fontWeight: 400,
            }}
          >
            {kw.desc}
          </div>
        </span>
      )}
    </span>
  );
}
