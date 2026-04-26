/**
 * Settings modal: typography (font family + size), narrative panel
 * animation style, color palette (surface/accent/text + preset buttons),
 * and a destructive restart. Dimmed backdrop closes on click. All
 * setters are passed in so the component doesn't touch stores directly.
 */

// import { PRESET_LABELS, PRESETS } from "../../lib/colors";
import type {
  HexColor,
  PaletteConfig,
  PresetName,
} from "../../lib/colors";
import { usePalette } from "../../stores/settings-store";
import type { PanelAnim, NarrativeSpeed } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface ConfigPanelProps {
  panelAnim: PanelAnim;
  narrativeSpeed: NarrativeSpeed;
  fontFamily: string;
  fontSize: number;
  paletteConfig: PaletteConfig;
  musicVolume: number;
  musicMuted: boolean;
  musicPauseOnFocusLost: boolean;
  onClose: () => void;
  onRestart: () => void;
  onChangeFontFamily: (v: string) => void;
  onChangeFontSize: (v: number) => void;
  onChangePanelAnim: (v: PanelAnim) => void;
  onChangeNarrativeSpeed: (v: NarrativeSpeed) => void;
  onChangePalettePreset: (name: PresetName) => void;
  onChangePaletteCustom: (
    surface: HexColor,
    accent: HexColor,
    text: HexColor,
  ) => void;
  onChangeMusicVolume: (v: number) => void;
  onChangeMusicMuted: (v: boolean) => void;
  onChangeMusicPauseOnFocusLost: (v: boolean) => void;
}

// type CustomBase = { surface: HexColor; accent: HexColor; text: HexColor };

// function currentCustomBase(config: PaletteConfig): CustomBase {
//   if (config.type === "custom") {
//     return { surface: config.surface, accent: config.accent, text: config.text };
//   }
//   const p = PRESETS[config.name];
//   return { surface: p.bg, accent: p.pri, text: p.pri5 };
// }

// const PANEL_ANIM_OPTIONS: readonly [PanelAnim, string][] = [
//   ["slide", "Slide"],
//   ["faderise", "Fade & Rise"],
//   ["curtain", "Curtain"],
// ];

const NARRATIVE_SPEED_OPTIONS: readonly [NarrativeSpeed, string][] = [
  ["slow", "Slow"],
  ["standard", "Standard"],
  ["fast", "Fast"],
  ["instant", "Instant"],
];

export function ConfigPanel({
  panelAnim,
  narrativeSpeed,
  fontFamily,
  fontSize,
  // paletteConfig,
  musicVolume,
  musicMuted,
  musicPauseOnFocusLost,
  onClose,
  onRestart,
  onChangeFontFamily,
  onChangeFontSize,
  // onChangePanelAnim,
  onChangeNarrativeSpeed,
  // onChangePalettePreset,
  // onChangePaletteCustom,
  onChangeMusicVolume,
  onChangeMusicMuted,
  onChangeMusicPauseOnFocusLost,
}: ConfigPanelProps) {
  const C = usePalette();
  // const base = currentCustomBase(paletteConfig);
  // const paletteRows: readonly [keyof CustomBase, string][] = [
  //   ["surface", "Surface"],
  //   ["accent", "Accent"],
  //   ["text", "Text"],
  // ];
  // const setBaseField = (k: keyof CustomBase, v: HexColor) => {
  //   const next = { ...base, [k]: v };
  //   onChangePaletteCustom(next.surface, next.accent, next.text);
  // };

  return (
    <>
      <div
        className="narr-dim"
        onClick={onClose}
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
          width: "100%",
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
              Configuration
            </span>
            <button
              onClick={onClose}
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
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              Typography
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: fs("sm"), color: C.dim, minWidth: 32 }}>
                Font
              </span>
              <select
                value={fontFamily}
                onChange={(e) => onChangeFontFamily(e.target.value)}
                style={{
                  flex: 1,
                  padding: "4px 8px",
                  borderRadius: 5,
                  fontSize: fs("sm"),
                  fontFamily: "inherit",
                  cursor: "pointer",
                  background: C.bg,
                  border: `1px solid ${C.bd}`,
                  color: C.pri5,
                }}
              >
                <option value="'DM Sans', sans-serif">DM Sans</option>
                <option value="'Courier New', monospace">Courier</option>
                <option value="'OpenDyslexic', sans-serif">Open Dyslexic</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: fs("sm"), color: C.dim, minWidth: 32 }}>
                Size
              </span>
              <input
                type="range"
                min={16}
                max={22}
                value={fontSize}
                onChange={(e) => onChangeFontSize(+e.target.value)}
                style={{ flex: 1, minWidth: 0, accentColor: C.pri }}
              />
              <span
                style={{ fontSize: fs("sm"), color: C.muted, minWidth: 28 }}
              >{`${fontSize}px`}</span>
            </div>
          </div>

          {/* <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              Panel Animation
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {PANEL_ANIM_OPTIONS.map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => onChangePanelAnim(v)}
                  style={{
                    flex: 1,
                    padding: "6px 8px",
                    borderRadius: 5,
                    fontSize: fs("xs"),
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    border: `1px solid ${panelAnim === v ? C.pri + "66" : C.bd + "44"}`,
                    background: panelAnim === v ? C.pri + "18" : "transparent",
                    color: panelAnim === v ? C.pri : C.muted,
                    transition: "all 0.15s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div> */}

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              Text Speed
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {NARRATIVE_SPEED_OPTIONS.map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => onChangeNarrativeSpeed(v)}
                  style={{
                    flex: 1,
                    padding: "6px 8px",
                    borderRadius: 5,
                    fontSize: fs("xs"),
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    border: `1px solid ${narrativeSpeed === v ? C.pri + "66" : C.bd + "44"}`,
                    background: narrativeSpeed === v ? C.pri + "18" : "transparent",
                    color: narrativeSpeed === v ? C.pri : C.muted,
                    transition: "all 0.15s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              Music
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: fs("sm"), color: C.dim, minWidth: 50 }}>Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={musicVolume}
                onChange={(e) => onChangeMusicVolume(+e.target.value)}
                style={{ flex: 1, minWidth: 0, accentColor: C.pri }}
              />
              <span style={{ fontSize: fs("sm"), color: C.muted, minWidth: 32 }}>
                {Math.round(musicVolume * 100)}%
              </span>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: fs("sm"), color: C.dim, minWidth: 50 }}>Mute</span>
              <button
                onClick={() => onChangeMusicMuted(!musicMuted)}
                style={{
                  padding: "4px 8px",
                  borderRadius: 5,
                  fontSize: fs("sm"),
                  fontFamily: "inherit",
                  cursor: "pointer",
                  background: musicMuted ? C.pri + "18" : "transparent",
                  border: `1px solid ${musicMuted ? C.pri + "66" : C.bd + "44"}`,
                  color: musicMuted ? C.pri : C.muted,
                  transition: "all 0.15s",
                  fontWeight: 500,
                }}
              >
                {musicMuted ? "Muted" : "Enabled"}
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: fs("sm"), color: C.dim, minWidth: 50 }}>Pause</span>
              <button
                onClick={() => onChangeMusicPauseOnFocusLost(!musicPauseOnFocusLost)}
                style={{
                  padding: "4px 8px",
                  borderRadius: 5,
                  fontSize: fs("sm"),
                  fontFamily: "inherit",
                  cursor: "pointer",
                  background: musicPauseOnFocusLost ? C.pri + "18" : "transparent",
                  border: `1px solid ${musicPauseOnFocusLost ? C.pri + "66" : C.bd + "44"}`,
                  color: musicPauseOnFocusLost ? C.pri : C.muted,
                  transition: "all 0.15s",
                  fontWeight: 500,
                }}
              >
                {musicPauseOnFocusLost ? "On focus lost" : "Always on"}
              </button>
            </div>
          </div>

          {/* <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              Color Palette
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginBottom: 10,
              }}
            >
              {paletteRows.map(([k, label]) => {
                const val = base[k];
                return (
                  <div
                    key={k}
                    style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}
                  >
                    <span
                      style={{ fontSize: fs("sm"), color: C.dim, minWidth: 44, flexShrink: 0 }}
                    >
                      {label}
                    </span>
                    <span
                      onClick={() => {
                        const el = document.getElementById("pal-" + k);
                        if (el) (el as HTMLInputElement).click();
                      }}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        background: val,
                        border: `2px solid ${C.bd}`,
                        cursor: "pointer",
                        flexShrink: 0,
                        boxShadow: `0 2px 8px ${val}44`,
                      }}
                    />
                    <span
                      style={{
                        fontSize: fs("xs"),
                        color: C.muted,
                        fontFamily: "monospace",
                        minWidth: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {val}
                    </span>
                    <input
                      id={"pal-" + k}
                      type="color"
                      value={val}
                      onChange={(e) => setBaseField(k, e.target.value)}
                      style={{
                        position: "absolute",
                        width: 0,
                        height: 0,
                        opacity: 0,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {(Object.keys(PRESETS) as PresetName[]).map((name) => {
                const preset = PRESETS[name];
                const active =
                  paletteConfig.type === "preset" &&
                  paletteConfig.name === name;
                return (
                  <button
                    key={name}
                    onClick={() => onChangePalettePreset(name)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 5,
                      fontSize: fs("xs"),
                      fontWeight: 600,
                      fontFamily: "inherit",
                      background: active ? preset.pri + "18" : "transparent",
                      border: `1px solid ${preset.pri}55`,
                      color: preset.pri,
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {PRESET_LABELS[name]}
                  </button>
                );
              })}
            </div>
          </div> */}

          <div style={{ borderTop: `1px solid ${C.bd}33`, paddingTop: 12 }}>
            <button
              onClick={onRestart}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 6,
                fontSize: fs("sm"),
                fontWeight: 600,
                fontFamily: "inherit",
                background: C.err0 + "15",
                border: `1px solid ${C.err1}44`,
                color: C.err1,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              Restart Game
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
