import { useState, useEffect } from "react";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import { useGameStore } from "../../stores/game-store";
import { fs } from "../../lib/fs";
import { hasSave, getSaveInfo } from "../../lib/save-load";
import ringsImg from "../../assets/images/rings.png";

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
        height: 58,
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
        fontSize: fs("lg"),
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

type BlendMode = NonNullable<React.CSSProperties["mixBlendMode"]>;

interface NoiseCfg {
  baseFreq: number;
  octaves: number;
  tile: number;
  opacity: number;
  blend: BlendMode;
  periodSec: number;
  direction: "cw" | "ccw";
  pivotX: number; // vw
  pivotY: number; // vh
  seed: number;
}

const DEFAULT_NOISE: NoiseCfg = {
  baseFreq: 0.85,
  octaves: 2,
  tile: 288,
  opacity: 0.36,
  blend: "color-dodge",
  periodSec: 3600,
  direction: "ccw",
  pivotX: 300,
  pivotY: -150,
  seed: 3,
};


function buildNoiseUrl(c: NoiseCfg): string {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${c.tile}' height='${c.tile}'>` +
    `<filter id='n'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${c.baseFreq}' numOctaves='${c.octaves}' stitchTiles='stitch' seed='${c.seed}'/>` +
    `</filter>` +
    `<rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${svg.replace(/#/g, "%23").replace(/"/g, "'")}")`;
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
  const noise = DEFAULT_NOISE;

  // Re-poll on every reset (Reset Tutorial wipes the save and bumps the
  // version) so Continue buttons disappear without a remount.
  const resetVersion = useGameStore((x) => x.resetVersion);
  useEffect(() => {
    setStorySave(hasSave("story") ? getSaveInfo("story") : null);
    setSurvivalSave(hasSave("survival") ? getSaveInfo("survival") : null);
  }, [resetVersion]);

  const closeMenu = () => {
    if (!standalone) {
      setShowMenu(false);
    }
  };

  const animClass = `menu-${panelAnim}`;

  return (
    <>
      {standalone && (
        <>
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 898,
              backgroundImage: `url(${ringsImg})`,
              backgroundSize: "cover",
              backgroundPosition: "60% center",
              filter: "sepia(1) hue-rotate(195deg) saturate(2.5) brightness(0.45)",
              pointerEvents: "none",
              animation: "menuBgFadeIn 1.5s ease both",
            }}
          />
          <div
            aria-hidden
            style={{
              position: "fixed",
              width: "1600vmax",
              height: "1600vmax",
              left: `calc(${noise.pivotX}vw - 800vmax)`,
              top: `calc(${noise.pivotY}vh - 800vmax)`,
              zIndex: 898,
              pointerEvents: "none",
              backgroundImage: buildNoiseUrl(noise),
              backgroundRepeat: "repeat",
              backgroundSize: `${noise.tile}px ${noise.tile}px`,
              transformOrigin: "center",
              animation: `menuNoiseRotate ${noise.periodSec}s linear infinite ${noise.direction === "ccw" ? "reverse" : "normal"}`,
              opacity: noise.opacity,
              mixBlendMode: noise.blend,
            }}
          />
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 899,
              background: `radial-gradient(ellipse at 70% 50%, transparent 20%, ${C.bg}cc 70%, ${C.bg} 100%)`,
              pointerEvents: "none",
              animation: "menuBgFadeIn 1.5s ease both",
            }}
          />
          <div
            style={{
              position: "fixed",
              right: 60,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 901,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 4,
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            <div
              style={{
                fontSize: fs("hero"),
                fontWeight: 800,
                color: C.pri5,
                letterSpacing: "0.04em",
                lineHeight: 1.05,
                textShadow: `0 0 18px ${C.bg}, 0 0 36px ${C.bg}, 0 2px 4px ${C.bg}, 0 0 60px ${C.pri}44`,
                animation: "menuFadeIn 1.5s ease both",
                animationDelay: "1.5s",
              }}
            >
              DS-4 STILLPOINT
            </div>
            <div
              style={{
                fontSize: fs("base"),
                fontWeight: 500,
                color: C.pri3,
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                textShadow: `0 0 12px ${C.bg}, 0 0 24px ${C.bg}, 0 1px 3px ${C.bg}`,
                animation: "menuFadeIn 0.75s ease both",
                animationDelay: "2.1s",
              }}
            >
              Saturn orbit. Helene moon. 
            </div>
          </div>
        </>
      )}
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
          zIndex: 902,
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
              label={`Continue Tutorial — Cycle ${storySave.cycle}`}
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
          <MenuBtn label="Tutorial" onClick={() => { onStartStory(); closeMenu(); }} />
          <MenuBtn label="Survival Mode" onClick={() => { onStartSurvival(); closeMenu(); }} />
          <div
            style={{
              height: 1,
              background: C.bd + "44",
              margin: "4px 16px",
            }}
          />
          <MenuBtn label="Configuration" onClick={() => setShowConfig(true)} />
          <MenuBtn label="Reset Tutorial" onClick={() => { onFullRestart(); closeMenu(); }} />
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
