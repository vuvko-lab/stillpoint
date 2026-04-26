/**
 * Store-wired wrapper around [./ConfigPanel.tsx](./ConfigPanel.tsx).
 * Centralises the ~15 settings-store selectors + the narrative-panel
 * preview flow that the presentational `ConfigPanel` expects as props,
 * so the page orchestrator only has to pass the restart handler.
 */

import { useCallback } from "react";
import { ConfigPanel } from "./ConfigPanel";
import { useSettingsStore, type PanelAnim } from "../../stores/settings-store";
import { useUIStore } from "../../stores/ui-store";
import { useNarrative } from "../../hooks/useNarrative";

interface ConfigPanelConnectedProps {
  onRestart: () => void;
}

export function ConfigPanelConnected({ onRestart }: ConfigPanelConnectedProps) {
  const setShowConfig = useUIStore((x) => x.setShowConfig);
  const setNarrative = useUIStore((x) => x.setNarrative);
  // Disable the trigger sweep — GamePage already owns the live narrative
  // flow. Without this, mounting the panel spins up a second evaluator
  // with an empty `seenRef` and re-fires queued beats from scratch.
  const { previewKnot } = useNarrative({ runTriggers: false });

  const fontFamily = useSettingsStore((x) => x.fontFamily);
  const setFontFamily = useSettingsStore((x) => x.setFontFamily);
  const fontSize = useSettingsStore((x) => x.fontSize);
  const setFontSize = useSettingsStore((x) => x.setFontSize);
  const paletteConfig = useSettingsStore((x) => x.paletteConfig);
  const setPalettePreset = useSettingsStore((x) => x.setPalettePreset);
  const setPaletteCustom = useSettingsStore((x) => x.setPaletteCustom);
  const panelAnim = useSettingsStore((x) => x.panelAnim);
  const setPanelAnim = useSettingsStore((x) => x.setPanelAnim);
  const narrativeSpeed = useSettingsStore((x) => x.narrativeSpeed);
  const setNarrativeSpeed = useSettingsStore((x) => x.setNarrativeSpeed);
  const musicVolume = useSettingsStore((x) => x.musicVolume);
  const musicMuted = useSettingsStore((x) => x.musicMuted);
  const musicPauseOnFocusLost = useSettingsStore((x) => x.musicPauseOnFocusLost);
  const setMusicVolume = useSettingsStore((x) => x.setMusicVolume);
  const setMusicMuted = useSettingsStore((x) => x.setMusicMuted);
  const setMusicPauseOnFocusLost = useSettingsStore((x) => x.setMusicPauseOnFocusLost);

  const onChangePanelAnim = useCallback(
    (v: PanelAnim) => {
      setPanelAnim(v);
      setNarrative(null);
      setTimeout(() => previewKnot("tut_intro"), 50);
    },
    [setPanelAnim, setNarrative, previewKnot],
  );

  return (
    <ConfigPanel
      panelAnim={panelAnim}
      narrativeSpeed={narrativeSpeed}
      fontFamily={fontFamily}
      fontSize={fontSize}
      paletteConfig={paletteConfig}
      musicVolume={musicVolume}
      musicMuted={musicMuted}
      musicPauseOnFocusLost={musicPauseOnFocusLost}
      onClose={() => setShowConfig(false)}
      onRestart={onRestart}
      onChangeFontFamily={setFontFamily}
      onChangeFontSize={setFontSize}
      onChangePanelAnim={onChangePanelAnim}
      onChangeNarrativeSpeed={setNarrativeSpeed}
      onChangePalettePreset={setPalettePreset}
      onChangePaletteCustom={setPaletteCustom}
      onChangeMusicVolume={setMusicVolume}
      onChangeMusicMuted={setMusicMuted}
      onChangeMusicPauseOnFocusLost={setMusicPauseOnFocusLost}
    />
  );
}
