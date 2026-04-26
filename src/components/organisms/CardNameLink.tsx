/**
 * Card hover preview: shows a full CardComp + long-form CardTooltip in a
 * floating Tip when the user hovers any wrapped trigger. CardNameLink is
 * the common shorthand — an underlined card-name "link" — but the same
 * preview is reused for whole-card hover targets (market entries, etc.)
 * via `CardHoverPreview` with custom children.
 */

import type { ReactNode } from "react";
import type { Card } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { CardComp } from "../molecules/CardComp";
import { CardTooltip } from "../molecules/CardTooltip";

interface CardHoverPreviewProps {
  card: Card;
  block?: boolean;
  children: ReactNode;
}

export function CardHoverPreview({ card, block = false, children }: CardHoverPreviewProps) {
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  return (
    <Tip
      block={block}
      tip={
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flexShrink: 0 }}>
            <CardComp card={card} zoneColors={zoneColors} />
          </div>
          <div style={{ width: 300, overflowY: "auto", maxHeight: 400 }}>
            <CardTooltip card={card} zoneColors={zoneColors} />
          </div>
        </div>
      }
      maxWidth={620}
    >
      {children}
    </Tip>
  );
}

interface CardNameLinkProps {
  card: Card;
  /** Override the link label (defaults to the card's name). */
  label?: string;
}

export function CardNameLink({ card, label }: CardNameLinkProps) {
  const C = usePalette();
  return (
    <CardHoverPreview card={card}>
      <span
        style={{
          color: C.pri,
          textDecoration: "underline",
          textDecorationColor: C.pri + "77",
          fontSize: "inherit",
          fontFamily: "inherit",
          fontWeight: 600,
          cursor: "default",
        }}
      >
        {label ?? card.name}
      </span>
    </CardHoverPreview>
  );
}
