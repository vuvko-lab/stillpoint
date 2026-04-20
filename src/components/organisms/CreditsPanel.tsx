import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";

export function CreditsPanel() {
  const C = usePalette();
  const panelAnim = useSettingsStore((s) => s.panelAnim);
  const showCredits = useUIStore((x) => x.showCredits);
  const setShowCredits = useUIStore((x) => x.setShowCredits);

  if (!showCredits) return null;

  return (
    <>
      <div
        className="narr-dim"
        onClick={() => setShowCredits(false)}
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
            <span style={{ fontSize: 16, fontWeight: 700, color: C.pri }}>
              Credits
            </span>
            <button
              onClick={() => setShowCredits(false)}
              style={{
                background: "transparent",
                border: "none",
                color: C.muted,
                fontSize: 16,
                cursor: "pointer",
                fontFamily: "inherit",
                padding: "2px 6px",
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Fonts
            </div>
            <div style={{ fontSize: 12, color: C.pri5, lineHeight: 1.5 }}>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>OpenDyslexic</div>
                <div style={{ color: C.muted, fontSize: 11 }}>Abbie Gonzalez · CC BY-SA</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Icons — game-icons.net (CC BY 3.0)
            </div>
            <div style={{ fontSize: 11, color: C.pri5, lineHeight: 1.6 }}>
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

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Music — Freesound.org
            </div>
            <div style={{ fontSize: 11, color: C.pri5, lineHeight: 1.8 }}>
              <div>
                <a href="https://freesound.org/people/Johnnie_Holiday/sounds/569920/" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  Atmospheric Ambient Pad 128bpm
                </a>
                <div style={{ color: C.muted, fontSize: 10 }}>Johnnie_Holiday · CC BY 4.0</div>
              </div>
              <div>
                <a href="https://freesound.org/people/GloryToTheMachine/sounds/849511/" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  AMUSEMENT_PARK 140BPM [MELODIC_DATA_STREAM // SEAMLESS LOOP]
                </a>
                <div style={{ color: C.muted, fontSize: 10 }}>GloryToTheMachine · CC BY 4.0</div>
              </div>
              <div>
                <a href="https://freesound.org/people/GloryToTheMachine/sounds/849513/" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  BUSY_CITY 120BPM [MELODIC_DATA_STREAM // SEAMLESS LOOP]
                </a>
                <div style={{ color: C.muted, fontSize: 10 }}>GloryToTheMachine · CC BY 4.0</div>
              </div>
              <div>
                <a href="https://freesound.org/people/GloryToTheMachine/sounds/845274/" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  NASOD 108 BPM [MELODIC_DATA_STREAM // SEAMLESS LOOP]
                </a>
                <div style={{ color: C.muted, fontSize: 10 }}>GloryToTheMachine · CC BY 4.0</div>
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Game Jam
            </div>
            <div style={{ fontSize: 12, color: C.pri5, lineHeight: 1.5 }}>
              Gamedev.js Jam 2026
              <div style={{ color: C.muted, fontSize: 11 }}>Theme: MACHINES</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
