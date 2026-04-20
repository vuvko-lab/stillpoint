import { usePalette } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";

export function CreditsPanel() {
  const C = usePalette();
  const showCredits = useUIStore((x) => x.showCredits);
  const setShowCredits = useUIStore((x) => x.setShowCredits);

  if (!showCredits) return null;

  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 920,
          background: "rgba(3, 2, 48, 0.55)",
          animation: "narrDimIn 0.3s ease both",
        }}
        onClick={() => setShowCredits(false)}
      />
      <div
        className="narr-slide"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 400,
          maxHeight: "80vh",
          overflowY: "auto",
          zIndex: 930,
          background: C.bg,
          border: `1px solid ${C.bd}44`,
          borderRadius: 8,
          padding: 24,
          fontFamily: "inherit",
          boxShadow: `0 8px 32px rgba(0, 0, 0, 0.3)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: C.pri,
            }}
          >
            Credits
          </div>
          <button
            onClick={() => setShowCredits(false)}
            style={{
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              color: C.muted,
              cursor: "pointer",
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.pri, marginBottom: 8 }}>
            OpenDyslexic
          </div>
          <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
            Abbie Gonzalez · CC BY-SA · opendyslexic.org
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.pri, marginBottom: 8 }}>
            Icons — game-icons.net (CC BY 3.0)
          </div>
          <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
            <div>bouncing-spring — Lorc</div>
            <div>pokecog — Delapouite</div>
            <div>credits-currency — Skoll</div>
            <div>riposte — Lorc</div>
            <div>divided-square — Delapouite</div>
            <div>microscope — Delapouite</div>
            <div>defense-satellite — Delapouite</div>
            <div>shaking-hands — Delapouite</div>
            <div>soldering-iron — Caro Asercion</div>
            <div>life-buoy — Delapouite</div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.pri, marginBottom: 8 }}>
            Gamedev.js Jam 2026
          </div>
          <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
            Theme: MACHINES
          </div>
        </div>
      </div>
    </>
  );
}
