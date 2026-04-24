import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import { fs } from "../../lib/fs";

export function AboutPanel() {
  const C = usePalette();
  const panelAnim = useSettingsStore((s) => s.panelAnim);
  const showAbout = useUIStore((x) => x.showAbout);
  const setShowAbout = useUIStore((x) => x.setShowAbout);

  if (!showAbout) return null;

  return (
    <>
      <div
        className="narr-dim"
        onClick={() => setShowAbout(false)}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 920,
          background: "rgba(3,2,48,0.6)",
          cursor: "pointer",
        }}
      />
      <div
        className={`narr-${panelAnim}`}
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          zIndex: 930,
          width: 340,
          maxHeight: "80vh",
          overflowY: "auto",
          background: `linear-gradient(135deg, ${C.bg1}f8, ${C.bg}f5)`,
          backdropFilter: "blur(12px)",
          borderRadius: 12,
          border: `1px solid ${C.pri}33`,
          boxShadow: `0 24px 64px ${C.bg}cc`,
          padding: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 8,
            top: 24,
            bottom: 24,
            width: 2,
            background: `linear-gradient(to bottom, transparent, ${C.pri}44, ${C.pri}, ${C.pri}44, transparent)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 8,
            top: 24,
            bottom: 24,
            width: 2,
            background: `linear-gradient(to bottom, transparent, ${C.pri}44, ${C.pri}, ${C.pri}44, transparent)`,
          }}
        />

        <div style={{ padding: "20px 28px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
              About
            </span>
            <button
              onClick={() => setShowAbout(false)}
              style={{
                background: "transparent",
                border: "none",
                color: C.muted,
                fontSize: fs("md"),
                cursor: "pointer",
                fontFamily: "inherit",
                padding: "2px 6px",
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: fs("lg"), fontWeight: 700, color: C.pri, marginBottom: 4 }}>
              DS-4 STILLPOINT
            </div>
            <div style={{ fontSize: fs("sm"), color: C.muted, marginBottom: 16 }}>
              Dock & Supply Station 4
            </div>

            <div style={{ fontSize: fs("xs"), color: C.pri5, marginBottom: 16, lineHeight: 1.5 }}>
              A solo deck-building + worker placement game inspired by Dune: Imperium boardgame.
            </div>

            <div
              style={{
                background: C.bg1 + "cc",
                border: `1px solid ${C.bd}44`,
                borderRadius: 6,
                padding: 12,
                marginBottom: 16,
                textAlign: "left",
              }}
            >
              <div style={{ fontSize: fs("xs"), color: C.dim, fontFamily: "monospace", marginBottom: 4 }}>
                Version: {__APP_VERSION__}
              </div>
              <div style={{ fontSize: fs("xs"), color: C.dim, fontFamily: "monospace" }}>
                Commit: {__GIT_COMMIT__}
              </div>
            </div>

            <div style={{ fontSize: fs("xs"), color: C.pri5, lineHeight: 1.5 }}>
              Gamedev.js Jam 2026
              <div style={{ color: C.muted, fontSize: fs("xs") }}>Theme: MACHINES</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
