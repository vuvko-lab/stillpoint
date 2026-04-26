/**
 * Inline resource glyph. `t` selects the resource key (S/P/T/M/R),
 * `n` is an optional quantity. Renders the resource's SVG icon tinted
 * to the live palette's semantic color, optionally followed by the
 * number — Requisition is a special-cased Diamond-style icon.
 */

import { RESOURCE_ICONS } from "./icons";
import { useResourceColors } from "../../stores/settings-store";
import { Tip } from "./Tip";

interface GProps {
  t: string;
  n?: number;
  size?: string | number;
}

export function G({ t, n, size = "1.1em" }: GProps) {
  const RC = useResourceColors();
  const reg = RESOURCE_ICONS[t];
  if (!reg) return null;
  const Ic = reg.comp;
  const color = (RC as Record<string, string>)[t] ?? reg.color;
  const tipText = `${reg.name} — ${reg.desc}`;
  return (
    <Tip tip={tipText}>
      <span
        style={{ display: "inline-flex", alignItems: "center", gap: 2, lineHeight: 1 }}
      >
        <Ic color={color} size={size} />
        {n !== undefined && (
          <span style={{ fontWeight: 700, color, lineHeight: 1 }}>{n}</span>
        )}
      </span>
    </Tip>
  );
}
