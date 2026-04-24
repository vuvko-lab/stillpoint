/**
 * Shown before the cycle-30 sync. Congratulates the player on 30 cycles
 * of survival and offers a "Continue indefinitely" button that lifts the
 * cycle cap.
 */

import { usePalette } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface PromotionScreenProps {
  onContinue: () => void;
}

export function PromotionScreen({ onContinue }: PromotionScreenProps) {
  const C = usePalette();

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(3,2,48,0.92)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          background: C.bg1,
          border: `1px solid ${C.ok1}55`,
          borderTop: `3px solid ${C.ok1}`,
          borderRadius: 12,
          maxWidth: 520,
          width: "100%",
          padding: "32px 36px",
          boxShadow: `0 16px 64px ${C.bg}ee, 0 0 40px ${C.ok1}18`,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: fs("display"), marginBottom: 12 }}>⬡</div>

        <div style={{ fontSize: fs("lg"), fontWeight: 700, color: C.ok1, marginBottom: 8 }}>
          TRANSFER RECOMMENDED
        </div>
        <div style={{ fontSize: fs("sm"), fontWeight: 600, color: C.pri5, marginBottom: 20 }}>
          DS-4 Stillpoint — Cycle 30 Complete
        </div>

        <div
          style={{
            fontSize: fs("sm"),
            color: C.muted,
            lineHeight: 1.7,
            marginBottom: 24,
            textAlign: "left",
          }}
        >
          <p style={{ margin: "0 0 12px" }}>
            Thirty cycles at Stillpoint. You kept the docks running, the overhead paid, and upper
            management at bay. That is not nothing — most managers posted to a backwater like Helene
            last half that long.
          </p>
          <p style={{ margin: "0 0 12px" }}>
            Corporate has flagged your file. A transfer case is being assembled. You could step away
            now, hand the station to the next poor soul, and call it a win.
          </p>
          <p style={{ margin: 0, color: C.pri5, fontStyle: "italic" }}>
            Or you stay on indefinitely — no cycle limit, just you, the demands, and however long
            you can hold it together.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button
            onClick={onContinue}
            style={{
              padding: "11px 24px",
              background: C.ok1,
              color: C.bg,
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: fs("sm"),
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Stay on — Continue Indefinitely
          </button>
        </div>
      </div>
    </div>
  );
}
