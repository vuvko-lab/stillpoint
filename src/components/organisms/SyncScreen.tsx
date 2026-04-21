/**
 * Full-screen sync audit overlay. Shows dock job performance preview,
 * overhead calculation, a roguelike event with glyph-rendered choices,
 * and a Continue button to resolve the sync and advance the cycle.
 */

import { useMemo, useState } from "react";
import { calcOH } from "../../lib/deck";
import type { GameState } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { RenderGlyphs } from "../atoms/RenderGlyphs";

interface SyncScreenProps {
  state: GameState;
  onResolve: (choiceIdx?: number) => void;
}

export function SyncScreen({ state, onResolve }: SyncScreenProps) {
  const C = usePalette();
  const [selectedIdx, setSelectedIdx] = useState<number | undefined>(undefined);
  const event = state.pendingSyncEvent;
  const hasChoices = event && event.choices.length > 0;

  const dockPassed = state.jobsCompletedThisBlock >= state.syncJobTarget;
  const oh = useMemo(() => calcOH(state), [state]);
  const shortfall = Math.max(0, oh - state.credits);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(3,2,48,0.90)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        overflow: "auto",
      }}
    >
      <div
        style={{
          background: C.bg1,
          border: `1px solid ${C.pri}44`,
          borderRadius: 12,
          maxWidth: 600,
          width: "100%",
          overflow: "hidden",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        {/* Header */}
        <div
          style={{
            background: `linear-gradient(135deg, ${C.pri}22, ${C.bg}dd)`,
            padding: "16px 24px",
            borderBottom: `1px solid ${C.pri}44`,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: C.pri5 }}>
            SYNC AUDIT · Cycle {state.cycle} · Sync {Math.floor(state.cycle / 5)}
          </div>
        </div>

        {/* Dock + Overhead preview */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 0,
            borderBottom: `1px solid ${C.pri}44`,
          }}
        >
          {/* Dock jobs */}
          <div style={{ padding: "16px", borderRight: `1px solid ${C.pri}44` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 8 }}>
              DOCK JOBS
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.pri5, marginBottom: 4 }}>
              {state.jobsCompletedThisBlock}/{state.syncJobTarget}
            </div>
            {dockPassed ? (
              <div style={{ fontSize: 12, color: C.ok1 }}>
                ✓ Pass · +{3}M
              </div>
            ) : (
              <div style={{ fontSize: 12, color: C.err1 }}>
                ⚠ Fail · STRIKE
              </div>
            )}
          </div>

          {/* Overhead */}
          <div style={{ padding: "16px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 8 }}>
              OVERHEAD
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.pri5, marginBottom: 4 }}>
              {oh}M · {state.credits}M
            </div>
            {shortfall > 0 ? (
              <div style={{ fontSize: 12, color: C.warn1 }}>
                Shortfall: {shortfall}M · -{Math.ceil(shortfall * 0.5)} Corp
              </div>
            ) : (
              <div style={{ fontSize: 12, color: C.ok1 }}>
                ✓ Can pay
              </div>
            )}
          </div>
        </div>

        {/* Event panel */}
        {event && (
          <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.pri}44` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4 }}>
              EVENT
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.pri5, marginBottom: 4 }}>
              {event.title}
            </div>
            <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5, marginBottom: 12 }}>
              {event.desc}
            </div>

            {/* Choices */}
            {hasChoices && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {event.choices.map((choice, i) => {
                  const canDo = choice.available ? choice.available(state) : true;
                  const isSelected = selectedIdx === i;
                  return (
                    <button
                      key={i}
                      onClick={() => canDo && setSelectedIdx(i)}
                      disabled={!canDo}
                      style={{
                        padding: "10px 12px",
                        background: isSelected ? `${C.pri}44` : C.bg,
                        border: `1px solid ${isSelected ? C.pri : C.pri}44`,
                        borderRadius: 6,
                        color: canDo ? C.pri5 : C.dim,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: canDo ? "pointer" : "not-allowed",
                        opacity: canDo ? 1 : 0.5,
                        transition: "all 0.15s",
                        textAlign: "left",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span>{choice.header}</span>
                      <span style={{ flex: 1 }} />
                      <RenderGlyphs parts={choice.effect.glyph} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Continue button */}
        <div style={{ padding: "16px 24px", textAlign: "right" }}>
          <button
            onClick={() => onResolve(selectedIdx)}
            disabled={hasChoices ? selectedIdx === undefined : false}
            style={{
              padding: "10px 16px",
              background: hasChoices && selectedIdx === undefined ? C.dim : C.pri,
              color: C.bg,
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: 12,
              cursor: hasChoices && selectedIdx === undefined ? "not-allowed" : "pointer",
              opacity: hasChoices && selectedIdx === undefined ? 0.5 : 1,
            }}
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
