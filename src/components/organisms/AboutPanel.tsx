import { usePalette } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";

export function AboutPanel() {
  const C = usePalette();
  const showAbout = useUIStore((x) => x.showAbout);
  const setShowAbout = useUIStore((x) => x.setShowAbout);

  if (!showAbout) return null;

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
        onClick={() => setShowAbout(false)}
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
            About
          </div>
          <button
            onClick={() => setShowAbout(false)}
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

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: C.pri,
              marginBottom: 4,
              letterSpacing: "-0.01em",
            }}
          >
            DS-4 STILLPOINT
          </div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>
            Dock & Supply Station 4
          </div>

          <div style={{ fontSize: 12, color: C.muted, marginBottom: 16, lineHeight: 1.5 }}>
            A solo deck-building + worker placement game
          </div>

          <div
            style={{
              background: C.bg1,
              border: `1px solid ${C.bd}44`,
              borderRadius: 6,
              padding: 12,
              marginBottom: 20,
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: 11, color: C.dim, fontFamily: "monospace", marginBottom: 4 }}>
              Version: {__APP_VERSION__}
            </div>
            <div style={{ fontSize: 11, color: C.dim, fontFamily: "monospace" }}>
              Commit: {__GIT_COMMIT__}
            </div>
          </div>

          <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
            Gamedev.js Jam 2026
            <br />
            Theme: MACHINES
          </div>
        </div>
      </div>
    </>
  );
}
