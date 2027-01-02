/**
 * Icon and number pairs at any size, from the game's own icon set. Repairs use
 * the spanner (Lorc, game-icons.net, CC BY 3.0), as in the endless prototype.
 */

import type { GlyphPart } from "../../lib/types";
import { useResourceColors } from "../../stores/settings-store";
import { ACTION_ICONS, RESOURCE_ICONS, type IconProps } from "../atoms/icons";
import { NUMERAL } from "./kits";

export const REPAIR_COLOR = "#d45b5b";

const SPANNER =
  "M331.188 16.72c-40.712-.002-81.41 15.408-112.438 46.436c-43.866 43.864-56.798 107-38.813 162.25L17.03 388.312v25.75l170.22-170.218c2.75 5.84 5.847 11.555 9.344 17.094L17.03 440.5v51.78H64l181.875-181.874a159 159 0 0 0 17.03 9.438L90.44 492.28h27.03l164.75-164.75c55.182 17.85 118.21 4.884 162-38.905c41.415-41.414 54.998-99.91 41.282-152.813L380.22 241.125l-90.033-23.938l-23.968-90.03L371.53 21.843a161.5 161.5 0 0 0-40.342-5.125z";

export function IconSpanner({ color = REPAIR_COLOR, size = "1em" }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} aria-hidden style={{ display: "block", flexShrink: 0 }}>
      <path d={SPANNER} fill={color} />
    </svg>
  );
}

interface GlyphsProps {
  parts: GlyphPart[];
  size?: number;
  /** One colour for everything, where the real colours would not read. */
  mono?: string;
}

export function Glyphs({ parts, size = 20, mono }: GlyphsProps) {
  const resources = useResourceColors() as Record<string, string>;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.3), whiteSpace: "nowrap" }}>
      {parts.map((part, i) => {
        if (!Array.isArray(part)) {
          return (
            <span key={i} style={{ fontSize: size * 0.6, lineHeight: 1 }}>
              {part === "=>" ? "▸" : part}
            </span>
          );
        }
        const [code, n] = part as [string, number?];
        const entry = RESOURCE_ICONS[code] ?? ACTION_ICONS[code];
        const Icon = code === "V" ? IconSpanner : entry?.comp;
        if (!Icon) return null;
        const color = mono ?? (code === "V" ? REPAIR_COLOR : (resources[code] ?? entry.color));
        return (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, color }}>
            <Icon color={color} size={size} />
            {n !== undefined && n > 1 && <span style={{ ...NUMERAL, fontSize: size * 0.85 }}>{n}</span>}
          </span>
        );
      })}
    </span>
  );
}
