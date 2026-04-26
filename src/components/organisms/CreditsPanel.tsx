import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import { fs } from "../../lib/fs";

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
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          zIndex: 930,
          width: 340,
        }}
      >
      <div
        className={`narr-${panelAnim}`}
        style={{
          maxHeight: "80vh",
          overflowY: "auto",
          overflowX: "hidden",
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
              Credits
            </span>
            <button
              onClick={() => setShowCredits(false)}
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

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Fonts
            </div>
            <div style={{ fontSize: fs("sm"), color: C.pri5, lineHeight: 1.5 }}>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>OpenDyslexic</div>
                <div style={{ color: C.muted, fontSize: fs("xs") }}>Abbie Gonzalez · CC BY-SA</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Icons — game-icons.net (CC BY 3.0)
            </div>
            <div style={{ fontSize: fs("xs"), color: C.pri5, lineHeight: 1.6 }}>
              <div>screw — Delapouite</div>
              <div>pokecog — Delapouite</div>
              <div>credits-currency — Skoll</div>
              <div>riposte — Lorc</div>
              <div>divided-square — Delapouite</div>
              <div>microscope — Delapouite</div>
              <div>defense-satellite — Delapouite</div>
              <div>shaking-hands — Delapouite</div>
              <div>soldering-iron — Caro Asercion</div>
              <div>life-buoy — Delapouite</div>
              <div>card-draw — faithtoken</div>
              <div>card-burn — Delapouite</div>
              <div>screwdriver — Lorc</div>
              <div>circuitry — Lorc</div>
              <div>plain-padlock — Delapouite</div>
              <div>hazard-sign — Lorc</div>
              <div>moon-orbit — Delapouite (favicon)</div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Icons — Noun Project (CC BY 3.0)
            </div>
            <div style={{ fontSize: fs("xs"), color: C.pri5, lineHeight: 1.6 }}>
              <div>
                deck of cards — Daniel Solis (
                <a
                  href="https://thenounproject.com/browse/icons/term/deck-of-cards/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="deck of cards Icons"
                  style={{ color: C.pri, textDecoration: "none" }}
                >
                  Noun Project
                </a>
                )
              </div>
              <div>
                arrow — Rainbow Designs (
                <a
                  href="https://thenounproject.com/browse/icons/term/arrow/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Arrow Icons"
                  style={{ color: C.pri, textDecoration: "none" }}
                >
                  Noun Project
                </a>
                )
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Music
            </div>
            <div style={{ fontSize: fs("xs"), color: C.pri5, lineHeight: 1.8 }}>
              <div>
                <a href="https://opengameart.org/content/space-ambient" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  Space Ambient
                </a>
                <div style={{ color: C.muted, fontSize: fs("xs") }}>Ville Seppänen · CC BY 3.0</div>
              </div>
              <div>
                <a href="https://opengameart.org/content/saturns-ring-gl0ryt0th3m4ch1n3" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  Saturn's Ring
                </a>
                <div style={{ color: C.muted, fontSize: fs("xs") }}>GloryToTheMachine · CC BY 4.0</div>
              </div>
              <div>
                <a href="https://freesound.org/people/Johnnie_Holiday/sounds/569920/" target="_blank" rel="noopener noreferrer" style={{ color: C.pri, textDecoration: "none" }}>
                  Atmospheric Ambient Pad 128bpm
                </a>
                <div style={{ color: C.muted, fontSize: fs("xs") }}>Johnnie_Holiday · CC BY 4.0</div>
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              Game Jam
            </div>
            <div style={{ fontSize: fs("sm"), color: C.pri5, lineHeight: 1.5 }}>
              Gamedev.js Jam 2026
              <div style={{ color: C.muted, fontSize: fs("xs") }}>Theme: MACHINES</div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
