/**
 * Right-side sidebar: dock job progress, overhead forecast, strike
 * indicators, the market list, Supply Requisition card, and spend-phase
 * action buttons. Reads from game state; all mutations are delegated to
 * the parent through callback props.
 */

import { INFLUENCE_CAP } from "../../lib/game-config";
import type { GameState, GlyphPart } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { SpBtn } from "../molecules/SpBtn";
import { IconDocks } from "../atoms/icons";
import { fs } from "../../lib/fs";
import { iconSize } from "../../lib/icon-scale";
import { SquareTracker } from "../molecules/SquareTracker";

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
  onOpenMarket: () => void;
  onDock: () => void;
  onFaction: (f: "corp" | "local" | "explorer") => void;
}

export function RightPanel({
  state: s,
  overhead,
  canBuy,
  onOpenMarket,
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
            : `Job Queue: complete ${s.syncJobTarget} per sync (${s.jobsCompletedThisBlock}/${s.syncJobTarget} this block, ${daysLeft} cycles left). Miss it = STRIKE.`
        }
      >
        <div
          data-testid="jobs-summary"
          data-jobs-done={s.jobsCompletedThisBlock}
          data-jobs-target={s.syncJobTarget}
          style={{
            background: C.bg1,
            border: `1px solid #d45b5b55`,
            borderLeft: `3px solid #d45b5b`,
            borderRadius: 8,
            padding: "8px 10px",
            width: "100%",
          }}
        >
          <div style={{ fontSize: fs("base"), fontWeight: 700, color: "#d45b5b", display: "flex", alignItems: "center", gap: 5 }}>
            <IconDocks color="#d45b5b" size="1em" /> Job Queue
          </div>
          {s.cycle === 0 ? (
            <div
              style={{
                fontSize: fs("xs"),
                color: C.muted,
                marginTop: 4,
                fontStyle: "italic",
              }}
            >
              Awaiting first assignment
            </div>
          ) : (
            <>
              <div style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5, marginTop: 2 }}>
                {s.jobsCompletedThisBlock}/{s.syncJobTarget}
              </div>
              <div style={{ display: "flex", gap: 4, alignItems: "center", marginTop: 3 }}>
                <span style={{ fontSize: fs("xs"), fontWeight: 400, color: C.muted, whiteSpace: "nowrap" }}>Until next SYNC:</span>
                <SquareTracker
                  count={daysLeft}
                  max={5}
                  fillDirection="right-to-left"
                  filledColor={C.err0}
                  emptyColor={C.bg}
                  borderColor={C.err1}
                  borderWidth={2}
                  size={15}
                  gap={3}
                />
              </div>
              {s.activeJobs.length === 0 ? (
                <div
                  style={{
                    fontSize: fs("xs"),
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
                    const stepsCompleted = Math.floor(pct / 25);
                    return (
                      <div key={job.id} style={{ fontSize: fs("sm") }}>
                        <div
                          style={{
                            color: "#d45b5b",
                            fontWeight: 600,
                            marginBottom: 3,
                          }}
                        >
                          {job.name}
                        </div>
                        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                          <div
                            style={{
                              flex: 1,
                              height: 6,
                              background: C.bg,
                              borderRadius: 3,
                              overflow: "hidden",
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
                          <div style={{ display: "flex", gap: 2, minWidth: "fit-content" }}>
                            {[0, 1, 2, 3].map((i) => (
                              <div
                                key={i}
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: "50%",
                                  background: i < stepsCompleted ? (pct >= 100 ? C.ok1 : C.pri) : "transparent",
                                  border: `1px solid ${i < stepsCompleted ? (pct >= 100 ? C.ok1 : C.pri) : C.muted}22`,
                                }}
                              />
                            ))}
                          </div>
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
        tip={`Deck budget is ${s.deckBudget} REQ/sync. Your deck currently costs ${overhead} REQ/sync. Overbudget amount is paid from Money at each sync; if you can't pay, lose Corporate influence.`}
      >
        <div
          style={{
            width: "100%",
            padding: "8px 10px",
            background: C.bg1,
            borderRadius: 6,
            border: `1px solid ${C.bd}`,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>DECK BUDGET</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
              <Diamond value={s.deckBudget} size={18} />
              <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.muted }}> / SYNC</span>
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>CURRENT COST</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
              <Diamond value={overhead} size={18} bg={overhead > s.deckBudget ? C.err0 : undefined} />
              <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.muted }}> / SYNC</span>
            </span>
          </div>
          {(() => {
            const delta = s.deckBudget - overhead;
            return (
              <div style={{ fontSize: fs("sm"), fontWeight: 700, color: delta >= 0 ? C.ok1 : C.err1, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 3 }}>
                {delta >= 0
                  ? <>Under budget: <Diamond value={delta} size={16} /></>
                  : <>Over budget: <Diamond value={-delta} size={16} bg={C.err0} /></>}
              </div>
            );
          })()}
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
          <span style={{ fontSize: fs("sm"), fontWeight: 600, color: C.muted }}>
            Strikes
          </span>
          <SquareTracker
            count={s.strikes}
            max={3}
            fillDirection="left-to-right"
            filledColor={C.err0}
            emptyColor={C.bg}
            borderColor={C.bd}
            borderWidth={2}
          />
        </div>
      </Tip>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 2px",
        }}
      >
        <span
          style={{
            fontSize: fs("xs"),
            fontWeight: 700,
            color: C.muted,
            letterSpacing: "0.06em",
          }}
        >
          MARKET
        </span>
        {canBuy && (
          <button
            onClick={onOpenMarket}
            style={{
              padding: "3px 10px",
              borderRadius: 5,
              fontSize: fs("xs"),
              fontWeight: 700,
              fontFamily: "inherit",
              cursor: "pointer",
              background: C.pri + "18",
              border: `1px solid ${C.pri}55`,
              color: C.pri,
              transition: "all 0.15s",
            }}
          >
            Browse →
          </button>
        )}
      </div>
      {s.market.map((c) => {
        const affordable = s.req >= c.rc;
        const isCrew = c.type === "CREW";
        const { cost: dispCost, reward: dispReward } = splitOnArrow(c.disp);
        const hasCost = dispCost.length > 0;
        return (
          <Tip key={c.id} block>
            <div
              data-testid={`market-card-${c.id}`}
              data-market-ok={canBuy && affordable ? "true" : "false"}
              style={{
                background: C.bg2,
                borderRadius: 8,
                width: "100%",
                overflow: "hidden",
                border: `1px solid ${canBuy && affordable ? C.pri + "55" : C.bd}`,
                boxShadow: `0 2px 8px ${C.bg}66`,
                opacity: canBuy && !affordable ? 0.45 : 1,
                transition: "all 0.15s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 8px 3px",
                }}
              >
                <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5 }}>
                  {c.name}
                </span>
                <Tip tip={`Requisition cost: ${c.rc} (Req to buy / Money per sync)`}>
                  <Diamond value={c.rc} size={20} />
                </Tip>
              </div>
              <div style={{ padding: "0 8px 4px" }}>
                <span
                  style={{
                    fontSize: fs("micro"),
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
              </div>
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
                    fontSize: fs("micro"),
                    fontWeight: 700,
                    color: C.muted,
                    letterSpacing: "0.05em",
                    padding: "4px 0 4px 8px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  DISP
                </div>
                {hasCost && (
                  <>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 2,
                        padding: "4px 5px",
                        marginLeft: 5,
                        background: COST_TINT,
                        borderRadius: "3px 0 0 3px",
                        fontSize: fs("sm"),
                        fontWeight: 700,
                      }}
                    >
                      <RenderGlyphs parts={dispCost} size={iconSize("md")} />
                    </div>
                    <div
                      style={{
                        width: 18,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: `linear-gradient(to right, #e8944a18, transparent)`,
                      }}
                    >
                      <svg viewBox="0 0 10 14" width="8" height="12" style={{ display: "block" }}>
                        <path d="M2 1 L8 7 L2 13" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </>
                )}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    padding: hasCost ? "4px 6px 4px 0" : "4px 6px 4px 5px",
                    fontSize: fs("sm"),
                    fontWeight: 700,
                    flexWrap: "wrap",
                  }}
                >
                  <RenderGlyphs parts={dispReward} size={iconSize("md")} />
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                  background: C.tn0 + "dd",
                  padding: "4px 8px",
                  fontSize: fs("sm"),
                  fontWeight: 700,
                }}
              >
                <span style={{ fontSize: fs("micro"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em", marginRight: 2 }}>
                  LOG
                </span>
                {c.logE ? (
                  <RenderGlyphs parts={c.logE} size={iconSize("md")} />
                ) : (
                  <span style={{ fontSize: fs("xs"), color: C.muted }}>—</span>
                )}
              </div>
            </div>
          </Tip>
        );
      })}
      <Tip block tip="Supply Requisition. Always available. 2 Req cost, adds M2 overhead. Max 2 per sync.">
        <div
          data-testid="market-card-reserve"
          data-market-ok="false"
          style={{
            padding: "6px 8px",
            background: C.bg1,
            borderRadius: 6,
            width: "100%",
            border: `1px dashed ${C.bd}`,
            opacity: 0.5,
          }}
        >
          <div style={{ fontSize: fs("sm"), fontWeight: 600, color: C.dim }}>Supply Req.</div>
          <div style={{ fontSize: fs("sm"), color: C.pri }}>
            <Diamond value={2} size={16} /> ({s.reserveBought}/{s.reserveMax})
          </div>
        </div>
      </Tip>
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
            ok={s.req >= 3 && s.corpInf < INFLUENCE_CAP}
            fn={() => onFaction("corp")}
            tip="Spend 3 Req for +1 Corporate influence. Advance toward gated slot."
          />
          <SpBtn
            label="👥+1 Local"
            cost={3}
            ok={s.req >= 3 && s.localInf < INFLUENCE_CAP}
            fn={() => onFaction("local")}
            tip="Spend 3 Req for +1 Local influence. Advance toward gated slot."
          />
          <SpBtn
            label="🔭+1 Exp"
            cost={3}
            ok={s.req >= 3 && s.explorerInf < INFLUENCE_CAP}
            fn={() => onFaction("explorer")}
            tip="Spend 3 Req for +1 Explorer influence. Advance toward gated slot."
          />
        </div>
      )}
    </div>
  );
}
