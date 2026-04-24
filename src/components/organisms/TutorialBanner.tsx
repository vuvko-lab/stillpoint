/**
 * Hearthstone-style guided tutorial banner. Lays down a dim overlay and
 * floats a pulsing instruction pill above the hand. Text auto-derives
 * from the current selection state when a `cardId` is set — prompt the
 * player to pick the highlighted card, then to click the glowing slot.
 */

import type { Card } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import type { TutHighlight } from "../../stores/ui-store";
import { fs } from "../../lib/fs";

interface TutorialBannerProps {
  highlight: TutHighlight | null;
  sel: Card | null;
}

export function TutorialBanner({ highlight, sel }: TutorialBannerProps) {
  const C = usePalette();
  if (!highlight) return null;

  const hasCard = !!highlight.cardId;
  const cardSelected = !!sel && !!highlight.cardId && sel.id === highlight.cardId;

  let text = highlight.text || "";
  if (hasCard && !cardSelected && highlight.cardId) {
    const name =
      highlight.cardId.charAt(0).toUpperCase() + highlight.cardId.slice(1);
    text = `Select ${name} from your hand.`;
  } else if (cardSelected) {
    text = "Now click the highlighted slot on the board.";
  }

  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 800,
          background: "rgba(3,2,48,0.5)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: 200,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 830,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 24px",
          borderRadius: 10,
          background: C.bg1 + "ee",
          border: `2px solid ${C.pri}55`,
          backdropFilter: "blur(8px)",
          boxShadow: `0 0 32px ${C.pri}22, 0 8px 24px ${C.bg}cc`,
        }}
      >
        <span
          style={{
            fontSize: fs("lg"),
            color: C.pri,
            animation: "tutPulse 1.5s ease-in-out infinite",
          }}
        >
          {cardSelected ? "👆" : "👇"}
        </span>
        <div>
          <div
            style={{
              fontSize: fs("base"),
              fontWeight: 600,
              color: C.pri5,
              lineHeight: 1.4,
            }}
          >
            {text}
          </div>
          <div style={{ fontSize: fs("xs"), color: C.muted, marginTop: 2 }}>
            {cardSelected ? "Click the glowing slot" : "Click the glowing card"}
          </div>
        </div>
      </div>
    </>
  );
}
