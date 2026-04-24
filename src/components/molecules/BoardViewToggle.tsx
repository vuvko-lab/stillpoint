/**
 * Floating Map ⇄ List toggle anchored to the top-left of the board area.
 * Two buttons in a pill; the active side gets an accent tint.
 */

import { usePalette } from "../../stores/settings-store";
import type { BoardView } from "../../stores/ui-store";
import { fs } from "../../lib/fs";

interface BoardViewToggleProps {
  value: BoardView;
  onChange: (v: BoardView) => void;
}

const OPTIONS: readonly [BoardView, string][] = [
  ["map", "🗺 Map"],
  ["list", "📋 List"],
];

export function BoardViewToggle({ value, onChange }: BoardViewToggleProps) {
  const C = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        top: 6,
        left: 6,
        zIndex: 10,
        display: "flex",
        background: C.bg + "cc",
        borderRadius: 6,
        border: `1px solid ${C.bd}55`,
        backdropFilter: "blur(4px)",
        overflow: "hidden",
      }}
    >
      {OPTIONS.map(([v, label], i) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          style={{
            padding: "3px 10px",
            fontSize: fs("xs"),
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: "pointer",
            border: "none",
            background: value === v ? C.pri + "22" : "transparent",
            color: value === v ? C.pri : C.muted,
            borderRight: i === 0 ? `1px solid ${C.bd}44` : "none",
            transition: "all 0.15s",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
