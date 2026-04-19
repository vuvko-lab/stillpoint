/**
 * Right-side sidebar: dock job progress, overhead forecast, strike
 * indicators, the market list, Supply Requisition card, and spend-phase
 * action buttons. Reads from game state; all mutations are delegated to
 * the parent through callback props.
 */

import type { GameState, GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { G } from "../atoms/G";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { SpBtn } from "../molecules/SpBtn";

const COST_TINT = "#e8944a22";

function splitOnArrow(parts: GlyphPart[]): {
  cost: GlyphPart[];
  reward: GlyphPart[];
} {
  const i = parts.findIndex((p) => typeof p === "string" && p.trim() === "=>");
  if (i < 0) return { cost: [], reward: parts };
  return { cost: parts.slice(0, i), reward: parts.slice(i + 1) };
}

interface RightPanelProps {
  state: GameState;
  overhead: number;
  canBuy: boolean;
  onBuy: (id: string) => void;
  onDock: () => void;
  onFaction: (f: "corp" | "local" | "explorer") => void;
}

export function RightPanel({
  state: s,
  overhead,
  canBuy,
  onBuy,
  onDock,
  onFaction,
}: RightPanelProps) {
  const C = usePalette();
  const daysLeft = 5 - ((s.cycle - 1) % 5);

  return (
    <div
      style={{
        width: 267,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 5,
        overflowY: "auto",
      }}
    >
      <Tip
        block
        tip={
          s.cycle === 0
            ? "No active dock jobs during preparation cycle."
            : `Dock Jobs: complete ${s.syncJobTarget} per sync (${s.jobsCompletedThisBlock}/${s.syncJobTarget} this block, ${daysLeft} cycles left). Miss it = STRIKE.`
        }
      >
        <div
          data-testid="jobs-summary"
          data-jobs-done={s.jobsCompletedThisBlock}
          data-jobs-target={s.syncJobTarget}
          style={{
            background: C.bg1,
            border: `1px solid ${C.bd}`,
            borderRadius: 8,
            padding: "8px 10px",
            width: "100%",
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: C.pri5 }}>
            ⚓ Dock Jobs
          </div>
          {s.cycle === 0 ? (
            <div
              style={{
                fontSize: 11,
                color: C.muted,
                marginTop: 4,
                fontStyle: "italic",
              }}
            >
              Awaiting first assignment
            </div>
          ) : (
            <>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                {s.jobsCompletedThisBlock}/{s.syncJobTarget} · {daysLeft}d left
              </div>
              {s.activeJobs.length === 0 ? (
                <div
                  style={{
                    fontSize: 11,
                    color: C.muted,
                    marginTop: 4,
                    fontStyle: "italic",
                  }}
                >
                  No active jobs
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 5,
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                  }}
                >
                  {s.activeJobs.map((job) => {
                    const pct = Math.min(100, (job.progress / job.target) * 100);
                    return (
                      <div key={job.id} style={{ fontSize: 11 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            color: C.muted,
                          }}
                        >
                          <span style={{ color: C.pri5 }}>{job.name}</span>
                          <span>
                            {job.progress}/{job.target}
                          </span>
                        </div>
                        <div
                          style={{
                            height: 4,
                            background: C.bg,
                            borderRadius: 2,
                            overflow: "hidden",
                            marginTop: 2,
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${pct}%`,
                              background: pct >= 100 ? C.ok1 : C.pri,
                              transition: "width 0.3s",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </Tip>
      <Tip
        block
        tip={`Overhead: ${overhead}M per sync. Paid from Money at each sync (every 5 cycles). If you can't pay, lose Corporate influence.`}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            padding: "5px 10px",
            background: C.bg1,
            borderRadius: 6,
            border: `1px solid ${C.bd}`,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
            Overhead
          </span>
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: overhead > s.credits ? C.err1 : C.warn1,
            }}
          >
            {overhead}
            <G t="M" />
            /sync
          </span>
        </div>
      </Tip>
      <Tip
        block
        tip={`Strikes: ${s.strikes}/3. Miss a dock job deadline or can't pay overhead with 0 Corp influence = strike. 3 strikes = fired.`}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 10px",
            width: "100%",
            background: C.bg1,
            borderRadius: 6,
            border: `1px solid ${C.bd}`,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
            Strikes
          </span>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 15,
                height: 15,
                borderRadius: 3,
                background: i < s.strikes ? C.err0 : C.bg,
                border: `2px solid ${i < s.strikes ? C.err1 : C.bd}`,
              }}
            />
          ))}
        </div>
      </Tip>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: C.muted,
          textAlign: "center",
          letterSpacing: "0.06em",
        }}
      >
        MARKET
      </div>
      {s.market.map((c) => {
        const ok = canBuy && s.req >= (c.rc ?? Infinity);
        const isCrew = c.type === "CREW";
        const { cost: dispCost, reward: dispReward } = splitOnArrow(c.disp);
        const hasCost = dispCost.length > 0;
        return (
          <Tip key={c.id} block tip={c.tip}>
            <div
              data-testid={`market-card-${c.id}`}
              data-market-ok={ok ? "true" : "false"}
              onClick={() => ok && onBuy(c.id)}
              style={{
                background: C.bg2,
                borderRadius: 8,
                width: "100%",
                overflow: "hidden",
                border: `1px solid ${ok ? C.pri + "55" : C.bd}`,
                boxShadow: `0 2px 8px ${C.bg}66`,
                cursor: ok ? "pointer" : "default",
                opacity: ok ? 1 : 0.45,
                transition: "all 0.15s",
              }}
            >
              {/* Name + OH */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 8px 3px",
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 700, color: C.pri5 }}>
                  {c.name}
                </span>
                <Diamond value={c.oh} size={20} />
              </div>
              {/* Badge + RC */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 8px 4px",
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    padding: "1px 5px",
                    borderRadius: 3,
                    background: isCrew ? c.accent + "33" : C.warn1 + "22",
                    color: isCrew ? c.accent : C.warn1,
                    border: `1px solid ${isCrew ? c.accent + "55" : C.warn1 + "33"}`,
                  }}
                >
                  {isCrew ? "★ CREW" : "OPP"}
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    fontSize: 11,
                    fontWeight: 700,
                    color: C.pri,
                  }}
                >
                  <Diamond value={c.rc ?? 0} size={14} />
                </span>
              </div>
              {/* Dispatch bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "stretch",
                  background: C.tn2 + "cc",
                  minHeight: 30,
                  borderTop: `1px solid ${C.tn3}44`,
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    color: C.pri,
                    letterSpacing: "0.06em",
                    padding: "0 0 0 8px",
                    display: "flex",
                    alignItems: "center",
                    opacity: 0.85,
                  }}
                >
                  DISP
                </div>
                {hasCost && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      padding: "3px 6px",
                      marginLeft: 6,
                      background: COST_TINT,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <RenderGlyphs parts={dispCost} size="16px" />
                  </div>
                )}
                {hasCost && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 3px",
                      color: C.muted,
                      fontSize: 11,
                    }}
                  >
                    ▸
                  </div>
                )}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    padding: hasCost ? "3px 6px 3px 0" : "3px 8px 3px 6px",
                    fontSize: 12,
                    fontWeight: 700,
                    flexWrap: "wrap",
                  }}
                >
                  <RenderGlyphs parts={dispReward} size="16px" />
                </div>
              </div>
              {/* Log bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  background: C.tn0 + "dd",
                  borderTop: `1px solid ${C.tn3}33`,
                  padding: "3px 8px",
                  minHeight: 26,
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    color: C.muted,
                    letterSpacing: "0.06em",
                    opacity: 0.85,
                  }}
                >
                  LOG
                </span>
                {c.logE ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 2,
                      fontSize: 12,
                      fontWeight: 700,
                      flexWrap: "wrap",
                    }}
                  >
                    <RenderGlyphs parts={c.logE} size="16px" />
                  </span>
                ) : (
                  <span style={{ fontSize: 11, color: C.muted }}>—</span>
                )}
              </div>
            </div>
          </Tip>
        );
      })}
      {(() => {
        const ok = canBuy && s.req >= 2 && s.reserveBought < s.reserveMax;
        return (
          <Tip
            block
            tip="Supply Requisition. Always available. 2 Req cost, adds 2M overhead. Max 2 per sync."
          >
            <div
              data-testid="market-card-reserve"
              data-market-ok={ok ? "true" : "false"}
              onClick={() => ok && onBuy("reserve")}
              style={{
                padding: "6px 8px",
                background: C.bg1,
                borderRadius: 6,
                width: "100%",
                border: `1px dashed ${ok ? C.pri + "55" : C.bd}`,
                cursor: ok ? "pointer" : "default",
                opacity: ok ? 1 : 0.4,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: C.dim }}>
                Supply Req.
              </div>
              <div style={{ fontSize: 12, color: C.pri }}>
                <Diamond value={2} size={16} /> ({s.reserveBought}/
                {s.reserveMax})
              </div>
            </div>
          </Tip>
        );
      })()}
      {canBuy && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            marginTop: 2,
          }}
        >
          <SpBtn
            label="⚓+1 Prog"
            cost={2}
            ok={s.req >= 2}
            fn={onDock}
            tip="Spend 2 Req for +1 Dock Job Progress. Emergency push."
          />
          <SpBtn
            label="🏛+1 Corp"
            cost={3}
            ok={s.req >= 3 && s.corpInf < 5}
            fn={() => onFaction("corp")}
            tip="Spend 3 Req for +1 Corporate influence. Advance toward gated slot."
          />
          <SpBtn
            label="👥+1 Local"
            cost={3}
            ok={s.req >= 3 && s.localInf < 5}
            fn={() => onFaction("local")}
            tip="Spend 3 Req for +1 Local influence. Advance toward gated slot."
          />
          <SpBtn
            label="🔭+1 Exp"
            cost={3}
            ok={s.req >= 3 && s.explorerInf < 5}
            fn={() => onFaction("explorer")}
            tip="Spend 3 Req for +1 Explorer influence. Advance toward gated slot."
          />
        </div>
      )}
    </div>
  );
}
