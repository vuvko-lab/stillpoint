/**
 * Disco Elysium-style story panel that slides in from the right. Renders
 * a speaker header, title, paragraphs, and numbered choices. `animStyle`
 * swaps the opening animation (slide, fade-rise, curtain). A dim overlay
 * blocks board interactions while the panel is open.
 */

import { useState, useEffect } from "react";
import type { Narrative, NarrativeChoice } from "../../lib/types";
import { usePalette, useSettingsStore, NARRATIVE_SPEED_MS } from "../../stores/settings-store";
import type { PanelAnim } from "../../stores/settings-store";
import { fs } from "../../lib/fs";

interface NarrativePanelProps {
  narrative: Narrative | null;
  onChoice: (narrative: Narrative, choice: NarrativeChoice, idx: number) => void;
  animStyle?: PanelAnim;
}

export function NarrativePanel({
  narrative,
  onChoice,
  animStyle = "slide",
}: NarrativePanelProps) {
  const C = usePalette();
  const narrativeSpeed = useSettingsStore((s) => s.narrativeSpeed);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (!narrative) { setRevealed(0); return; }
    const interval = NARRATIVE_SPEED_MS[narrativeSpeed];
    if (interval === 0) {
      setRevealed(narrative.paras.length);
      return;
    }
    setRevealed(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const PANEL_SETTLE = 600;
    narrative.paras.forEach((_, i) => {
      timers.push(setTimeout(() => setRevealed(i + 1), PANEL_SETTLE + i * interval));
    });
    return () => timers.forEach(clearTimeout);
  }, [narrative?.id, narrativeSpeed]);

  if (!narrative) return null;

  const animClass =
    animStyle === "faderise"
      ? "narr-faderise"
      : animStyle === "curtain"
        ? "narr-curtain"
        : "narr-slide";

  const speakerColor = narrative.speakerColor ?? C.pri;

  return (
    <>
      <div
        className="narr-dim"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 890,
          background: "rgba(3,2,48,0.55)",
          pointerEvents: "auto",
        }}
      />
      <div
        className={animClass}
        style={{
          position: "fixed",
          top: 36,
          right: 0,
          bottom: 0,
          width: 420,
          zIndex: 900,
          display: "flex",
          flexDirection: "column",
          background: `linear-gradient(to right, ${C.bg}00 0%, ${C.bg}dd 8%, ${C.bg}f5 15%)`,
          backdropFilter: "blur(6px)",
          borderLeft: `2px solid ${C.bd}44`,
          padding: "0 0 0 32px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 40,
            bottom: 40,
            width: 2,
            background: `linear-gradient(to bottom, transparent, ${speakerColor}66, ${speakerColor}, ${speakerColor}66, transparent)`,
          }}
        />
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "40px 28px 20px 16px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {narrative.speaker && (
            <div
              style={{
                fontSize: fs("xs"),
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: speakerColor,
                marginBottom: 4,
              }}
            >
              {narrative.speaker}
            </div>
          )}
          <div
            data-testid="narr-title"
            data-narr-id={narrative.id}
            style={{
              fontSize: fs("xl"),
              fontWeight: 700,
              color: C.pri5,
              lineHeight: 1.2,
              marginBottom: 20,
              fontStyle: "italic",
            }}
          >
            {narrative.title}
          </div>
          {narrative.paras.map((p, i) => i < revealed && (
            <p
              key={i}
              className={narrativeSpeed === "instant" ? undefined : "narr-faderise"}
              style={{
                fontSize: fs("base"),
                lineHeight: 1.65,
                color: C.dim,
                marginBottom: 14,
                fontWeight: 400,
              }}
            >
              {p}
            </p>
          ))}
        </div>
        {revealed >= narrative.paras.length && (
        <div
          className="narr-faderise"
          style={{
            padding: "12px 28px 28px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            flexShrink: 0,
          }}
        >
          {narrative.choices.map((ch, i) => (
            <button
              key={i}
              onClick={() => onChoice(narrative, ch, i)}
              style={{
                padding: "12px 16px",
                borderRadius: 6,
                fontFamily: "inherit",
                fontSize: fs("base"),
                fontWeight: 600,
                cursor: "pointer",
                textAlign: "left",
                background: i === 0 ? speakerColor + "18" : "transparent",
                border: `1px solid ${i === 0 ? speakerColor + "55" : C.bd + "44"}`,
                color: i === 0 ? C.pri5 : C.dim,
                transition: "all 0.15s",
                lineHeight: 1.4,
              }}
            >
              <span
                style={{
                  color: speakerColor,
                  fontWeight: 700,
                  marginRight: 8,
                }}
              >
                {i + 1}.
              </span>
              {ch.text}
            </button>
          ))}
        </div>
        )}
      </div>
    </>
  );
}
