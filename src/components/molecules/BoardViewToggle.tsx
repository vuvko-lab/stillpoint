/**
 * Inline Map ⇄ List toggle pill. Two buttons in a pill; the active
 * side gets an accent tint. Designed to sit in a flex row alongside
 * the other header buttons.
 */

import type { ComponentType } from "react";
import { usePalette } from "../../stores/settings-store";
import type { BoardView } from "../../stores/ui-store";
import { fs } from "../../lib/fs";
import { IconStack, type IconProps } from "../atoms/icons";

interface BoardViewToggleProps {
  value: BoardView;
  onChange: (v: BoardView) => void;
}

interface Option {
  v: BoardView;
  label: string;
  Icon?: ComponentType<IconProps>;
  emoji?: string;
}

const OPTIONS: readonly Option[] = [
  { v: "map", label: "Map", emoji: "🗺" },
  { v: "list", label: "List", Icon: IconStack },
];

export function BoardViewToggle({ value, onChange }: BoardViewToggleProps) {
  const C = usePalette();
  return (
    <div
      style={{
        display: "inline-flex",
        background: C.bg + "cc",
        borderRadius: 5,
        border: `1px solid ${C.bd}55`,
        overflow: "hidden",
      }}
    >
      {OPTIONS.map(({ v, label, Icon, emoji }, i) => {
        const active = value === v;
        const tone = active ? C.pri : C.muted;
        return (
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
              background: active ? C.pri + "22" : "transparent",
              color: tone,
              borderRight: i === 0 ? `1px solid ${C.bd}44` : "none",
              transition: "all 0.15s",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              lineHeight: 1,
            }}
          >
            {Icon ? <Icon color={tone} size="14px" /> : <span>{emoji}</span>}
            {label}
          </button>
        );
      })}
    </div>
  );
}
