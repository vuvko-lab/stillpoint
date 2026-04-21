/**
 * Full-screen sync audit overlay. Shows dock job performance preview,
 * overhead calculation, applied roguelike events, overbudget mitigation
 * options, and a Continue button to resolve the sync and advance.
 */

import { useMemo } from "react";
import { calcOH } from "../../lib/deck";
import type { GameState } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { SURVIVAL_CONFIG } from "../../lib/sync-events";

type FactionKey = "corp" | "local" | "explorer";

interface SyncScreenProps {
  state: GameState;
  onResolve: () => void;
  onTakeCreditCard: () => void;
  onTakeFactionCard: (faction: FactionKey) => void;
}

const FACTION_LABELS: Record<FactionKey, string> = {
  corp: "Corp",
  local: "Local",
  explorer: "Explorer",
};

const FACTION_INF_KEY: Record<FactionKey, "corpInf" | "localInf" | "explorerInf"> = {
  corp: "corpInf",
  local: "localInf",
  explorer: "explorerInf",
};

export function SyncScreen({ state, onResolve, onTakeCreditCard, onTakeFactionCard }: SyncScreenProps) {
  const C = usePalette();

  const dockPassed = state.jobsCompletedThisBlock >= state.syncJobTarget;
  const oh = useMemo(() => calcOH(state), [state]);
  const shortfall = Math.max(0, oh - state.credits);

  const factions: FactionKey[] = ["corp", "local", "explorer"];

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
            SYNC AUDIT · Cycle {state.cycle} · Sync {state.syncNumber}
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
                ✓ Pass · +{SURVIVAL_CONFIG.syncPassBonus}M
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
              {oh}M · {state.credits}M avail
            </div>
            {shortfall > 0 ? (
              <div style={{ fontSize: 12, color: C.warn1 }}>
                Shortfall: {shortfall}M · -{Math.ceil(shortfall * SURVIVAL_CONFIG.overheadPenaltyRatio)} Corp inf
              </div>
            ) : (
              <div style={{ fontSize: 12, color: C.ok1 }}>
                ✓ Can pay
              </div>
            )}
          </div>
        </div>

        {/* Applied events log */}
        <div style={{ padding: "16px 24px", borderBottom: `1px solid ${C.pri}44` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>
              EVENT LOG
            </div>
            {state.syncDebug && (
              <div style={{ fontSize: 10, color: C.dim, fontFamily: "monospace" }}>
                budget {state.syncDebug.budget} (base {state.syncBudgetBase} + roll {state.syncDebug.roll >= 0 ? `+${state.syncDebug.roll}` : state.syncDebug.roll})
                {" · "}max {state.syncDebug.maxEvents}
                {" · "}spent {state.syncDebug.totalCost}
              </div>
            )}
          </div>
          {state.appliedSyncEvents.length === 0 ? (
            <div style={{ fontSize: 12, color: C.dim }}>No events this sync.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {state.appliedSyncEvents.map((ev) => {
                const isGood = ev.cost < 0;
                const badgeColor = isGood ? C.ok1 : C.err1;
                const badgeText = isGood ? `${ev.cost}` : `+${ev.cost}`;
                return (
                  <div key={ev.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: badgeColor,
                        border: `1px solid ${badgeColor}`,
                        borderRadius: 4,
                        padding: "1px 5px",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      {badgeText}
                    </span>
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: C.pri5 }}>{ev.title}</span>
                      <span style={{ fontSize: 12, color: C.muted }}> — {ev.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Overbudget mitigation */}
        {shortfall > 0 && (
          <div style={{ padding: "16px 24px", borderBottom: `1px solid ${C.pri}44` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.warn1, marginBottom: 10 }}>
              OVERHEAD SHORTFALL — MITIGATE
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {/* Emergency Credit */}
              <button
                onClick={onTakeCreditCard}
                disabled={state.syncCreditCardsTaken >= 2}
                style={{
                  padding: "10px 14px",
                  background: state.syncCreditCardsTaken >= 2 ? C.bg : `${C.warn1}22`,
                  border: `1px solid ${state.syncCreditCardsTaken >= 2 ? C.dim : C.warn1}`,
                  borderRadius: 6,
                  color: state.syncCreditCardsTaken >= 2 ? C.dim : C.warn1,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: state.syncCreditCardsTaken >= 2 ? "not-allowed" : "pointer",
                  opacity: state.syncCreditCardsTaken >= 2 ? 0.4 : 1,
                  textAlign: "left",
                }}
              >
                Take Emergency Credit (−3 OH)
                <span style={{ float: "right", opacity: 0.6 }}>
                  {state.syncCreditCardsTaken}/2 taken
                </span>
              </button>

              {/* Faction Support */}
              {factions.map((f) => {
                const inf = state[FACTION_INF_KEY[f]];
                const taken = !!state.syncFactionCardsTaken[f];
                const disabled = inf < 4 || taken;
                return (
                  <button
                    key={f}
                    onClick={() => onTakeFactionCard(f)}
                    disabled={disabled}
                    style={{
                      padding: "10px 14px",
                      background: disabled ? C.bg : `${C.info1}22`,
                      border: `1px solid ${disabled ? C.dim : C.info1}`,
                      borderRadius: 6,
                      color: disabled ? C.dim : C.info1,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: disabled ? "not-allowed" : "pointer",
                      opacity: disabled ? 0.4 : 1,
                      textAlign: "left",
                    }}
                  >
                    {FACTION_LABELS[f]} Support (costs 4 {FACTION_LABELS[f]} inf, −3 OH)
                    <span style={{ float: "right", opacity: 0.6 }}>
                      {inf} inf {taken ? "· taken" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Continue button */}
        <div style={{ padding: "16px 24px", textAlign: "right" }}>
          <button
            onClick={onResolve}
            style={{
              padding: "10px 16px",
              background: C.pri,
              color: C.bg,
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
