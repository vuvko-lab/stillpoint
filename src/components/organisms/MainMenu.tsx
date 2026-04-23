import { useState, useEffect } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import { fs } from "../../lib/fs";
import { hasSave, getSaveInfo } from "../../lib/save-load";

interface MainMenuProps {
  standalone: boolean;
  onStartStory: () => void;
  onStartSurvival: () => void;
  onFullRestart: () => void;
  onContinueStory?: () => void;
  onContinueSurvival?: () => void;
}

function MenuBtn({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  const [hov, setHov] = useState(false);
  const C = usePalette();

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: "100%",
        height: 48,
        padding: "0 24px 0 20px",
        borderTop: "none",
        borderRight: "none",
        borderBottom: "none",
        borderLeftWidth: 3,
        borderLeftColor: hov ? C.pri : "transparent",
        background: hov ? C.pri + "12" : "transparent",
        color: hov ? C.pri5 : C.muted,
        cursor: "pointer",
        textAlign: "left",
        fontSize: fs(15),
        fontFamily: "inherit",
        fontWeight: 500,
        transition: "border-color 0.15s ease, color 0.15s ease, background 0.15s ease",
        pointerEvents: "auto",
      }}
    >
      {label}
    </button>
  );
}

export function MainMenu({ standalone, onStartStory, onStartSurvival, onFullRestart, onContinueStory, onContinueSurvival }: MainMenuProps) {
  const C = usePalette();
  const panelAnim = useSettingsStore((s) => s.panelAnim);
  const setShowConfig = useUIStore((x) => x.setShowConfig);
  const setShowCredits = useUIStore((x) => x.setShowCredits);
  const setShowAbout = useUIStore((x) => x.setShowAbout);
  const setShowMenu = useUIStore((x) => x.setShowMenu);

  const [storySave, setStorySave] = useState<{ cycle: number; savedAt: number } | null>(null);
  const [survivalSave, setSurvivalSave] = useState<{ cycle: number; savedAt: number } | null>(null);

  useEffect(() => {
    setStorySave(hasSave("story") ? getSaveInfo("story") : null);
    setSurvivalSave(hasSave("survival") ? getSaveInfo("survival") : null);
  }, []);

  const closeMenu = () => {
    if (!standalone) {
      setShowMenu(false);
    }
  };

  const animClass = `menu-${panelAnim}`;

  return (
    <>
      {!standalone && (
        <div
          data-testid="menu-dim-overlay"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 889,
            background: "rgba(3, 2, 48, 0.55)",
            animation: "narrDimIn 0.3s ease both",
          }}
          onClick={() => setShowMenu(false)}
        />
      )}
      <div
        className={animClass}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          width: 340,
          zIndex: 900,
          background: `linear-gradient(to left, ${C.bg}00 0%, ${C.bg}dd 8%, ${C.bg}f5 15%)`,
          backdropFilter: "blur(6px)",
          borderRight: `1px solid ${C.bd}44`,
          display: "flex",
          flexDirection: "column",
          fontFamily: "inherit",
          pointerEvents: "auto",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 0, paddingTop: 100 }}>
          {storySave && onContinueStory && (
            <MenuBtn
              label={`Continue Story — Cycle ${storySave.cycle}`}
              onClick={() => { onContinueStory(); closeMenu(); }}
            />
          )}
          {survivalSave && onContinueSurvival && (
            <MenuBtn
              label={`Continue Survival — Cycle ${survivalSave.cycle}`}
              onClick={() => { onContinueSurvival(); closeMenu(); }}
            />
          )}
          {(storySave || survivalSave) && (
            <div style={{ height: 1, background: C.bd + "44", margin: "4px 16px" }} />
          )}
          <MenuBtn label="Story Mode" onClick={() => { onStartStory(); closeMenu(); }} />
          <MenuBtn label="Survival Mode" onClick={() => { onStartSurvival(); closeMenu(); }} />
          <div
            style={{
              height: 1,
              background: C.bd + "44",
              margin: "4px 16px",
            }}
          />
          <MenuBtn label="Configuration" onClick={() => setShowConfig(true)} />
          <MenuBtn label="Reset Story" onClick={() => { onFullRestart(); closeMenu(); }} />
          <div
            style={{
              height: 1,
              background: C.bd + "44",
              margin: "4px 16px",
            }}
          />
          <MenuBtn label="Credits" onClick={() => setShowCredits(true)} />
          <MenuBtn label="About" onClick={() => setShowAbout(true)} />
          {!standalone && (
            <>
              <div
                style={{
                  height: 1,
                  background: C.bd + "44",
                  margin: "4px 16px",
                }}
              />
              <MenuBtn label="Back to Game" onClick={() => setShowMenu(false)} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
