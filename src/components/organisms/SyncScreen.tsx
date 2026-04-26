/**
 * Full-screen sync audit wizard. Four tabs in a fixed sequence:
 *
 *   Review  — jobs done + budget summary + ways to deal with overhead
 *             (spend credits via budget boost, acquire cards).
 *   Effects — pick one permanent positive effect from the offer pool.
 *   Supply  — card upgrades and board upgrades (sync-shop "upgrade"/"board").
 *   Targets — upcoming dock jobs + rolled events for the next sync.
 *
 * The footer Next button advances tabs; the last tab's Next calls
 * `onResolve()` to apply the audit and continue the cycle.
 */

import { useMemo, useState } from "react";
import { calcOH } from "../../lib/deck";
import { SYNC_SHOP } from "../../lib/sync-shop";
import { getSyncReward, syncRewardPickCount } from "../../lib/sync-rewards";
import type { Card, GameState, SyncShopDef } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { Diamond } from "../atoms/Diamond";
import { IconHazard } from "../atoms/icons";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { CardNameLink } from "./CardNameLink";
import { panelBtnStyle } from "./CardPickerPanel";
import { PileOverlay } from "./PileOverlay";
import { fs } from "../../lib/fs";

interface SyncScreenProps {
  state: GameState;
  onResolve: () => void;
  onTakeShopItem: (itemId: string, targetCardId?: string) => void;
  onRefundShopItem: (itemId: string) => void;
  onPickSyncReward?: (rewardId: string) => void;
}

// ── Sub-components ─────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  const C = usePalette();
  return (
    <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, marginBottom: 6, letterSpacing: "0.08em" }}>
      {label}
    </div>
  );
}

function ShopBtn({
  label,
  disabled,
  active,
  onClick,
}: {
  label: string;
  disabled: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  const C = usePalette();
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "4px 10px",
        background: active ? C.pri + "33" : disabled ? "transparent" : C.bg2,
        border: `1px solid ${disabled ? C.dim : active ? C.pri : C.pri + "55"}`,
        borderRadius: 5,
        color: disabled ? C.dim : active ? C.pri5 : C.pri5,
        fontSize: fs("xs"),
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {label}
    </button>
  );
}


/**
 * Render a rewardLabel string, substituting any `{card}` token with a
 * CardNameLink. Falls back to plain text when no card or no token present.
 */
function RewardLabel({ label, rewardCard }: { label: string; rewardCard?: Card }) {
  if (!rewardCard || !label.includes("{card}")) {
    return <>{label}</>;
  }
  const parts = label.split("{card}");
  return (
    <>
      {parts[0]}
      <CardNameLink card={rewardCard} />
      {parts[1]}
    </>
  );
}

function ShopRow({
  item,
  state,
  onBuy,
  onPendingUpgrade,
  pendingUpgradeId,
}: {
  item: SyncShopDef;
  state: GameState;
  onBuy: (itemId: string) => void;
  onPendingUpgrade?: (itemId: string | null) => void;
  pendingUpgradeId?: string | null;
}) {
  const C = usePalette();
  const purchases = state.syncShopPurchases[item.id] ?? 0;
  const canAfford = item.check(state);
  const atMax = item.maxPerSync > 0 && purchases >= item.maxPerSync;
  const alreadyBoard = item.kind === "board" && state.boardUpgradeIds.includes(item.id);
  const disabled = !canAfford || atMax || alreadyBoard;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "5px 0",
        borderBottom: `1px solid ${C.bd}22`,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: fs("sm"), fontWeight: 600, color: C.pri5 }}>{item.title}</span>
        <span style={{ fontSize: fs("sm"), color: C.muted, marginLeft: 6 }}>
          <RenderGlyphs parts={item.costGlyph} />
        </span>
        {item.kind !== "budget" && (
          <span style={{ fontSize: fs("sm"), color: C.dim, marginLeft: 6 }}>
            {"→ "}
            <RewardLabel label={item.rewardLabel} rewardCard={item.rewardCard} />
          </span>
        )}
        {purchases > 0 && item.kind !== "board" && (
          <span style={{ fontSize: fs("xs"), color: C.ok1, marginLeft: 6 }}>×{purchases}</span>
        )}
      </div>

      {item.kind === "budget" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <ShopBtn
            label="−"
            disabled={purchases === 0}
            onClick={() => onBuy(`__refund__${item.id}`)}
          />
          <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5, minWidth: 18, textAlign: "center" }}>
            {purchases}
          </span>
          <ShopBtn label="+" disabled={!canAfford} onClick={() => onBuy(item.id)} />
        </div>
      ) : item.kind === "upgrade" ? (
        alreadyBoard ? (
          <span style={{ fontSize: fs("xs"), color: C.ok1 }}>✓ Active</span>
        ) : (
          <ShopBtn
            label={pendingUpgradeId === item.id ? "Cancel" : "Pick card"}
            disabled={disabled && pendingUpgradeId !== item.id}
            active={pendingUpgradeId === item.id}
            onClick={() => onPendingUpgrade?.(pendingUpgradeId === item.id ? null : item.id)}
          />
        )
      ) : item.kind === "board" ? (
        alreadyBoard ? (
          <span style={{ fontSize: fs("xs"), color: C.ok1 }}>✓ Active</span>
        ) : (
          <ShopBtn label="Buy" disabled={disabled} onClick={() => onBuy(item.id)} />
        )
      ) : (
        <ShopBtn label="Buy" disabled={disabled} onClick={() => onBuy(item.id)} />
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

type SyncTab = "review" | "effects" | "supply" | "targets";
const TAB_ORDER: readonly SyncTab[] = ["review", "effects", "supply", "targets"];
const TAB_LABEL: Record<SyncTab, string> = {
  review: "Review",
  effects: "Effects",
  supply: "Supply",
  targets: "Targets",
};

export function SyncScreen({ state, onResolve, onTakeShopItem, onRefundShopItem, onPickSyncReward }: SyncScreenProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  const [pendingUpgradeId, setPendingUpgradeId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SyncTab>("review");
  const [minimized, setMinimized] = useState(false);

  const oh = useMemo(() => calcOH(state), [state]);
  const effectiveBudget = state.deckBudget + state.syncBudgetBonus;
  const shortfall = Math.max(0, oh - effectiveBudget);
  const pickLimit = syncRewardPickCount(state);

  const budgetItems = SYNC_SHOP.filter((i) => i.kind === "budget");
  const cardItems = SYNC_SHOP.filter((i) => i.kind === "card");
  const upgradeItems = SYNC_SHOP.filter((i) => i.kind === "upgrade");
  const boardItems = SYNC_SHOP.filter((i) => i.kind === "board");

  const pendingUpgradeItem = pendingUpgradeId ? SYNC_SHOP.find((i) => i.id === pendingUpgradeId) : null;
  const targetableCards = pendingUpgradeItem
    ? state.collection.filter((c) => pendingUpgradeItem.targetable?.(c))
    : [];

  function handleShopBuy(itemId: string) {
    if (itemId.startsWith("__refund__")) {
      onRefundShopItem(itemId.replace("__refund__", ""));
    } else {
      onTakeShopItem(itemId);
    }
  }

  function handleCardPick(cardId: string) {
    if (!pendingUpgradeId) return;
    onTakeShopItem(pendingUpgradeId, cardId);
    setPendingUpgradeId(null);
  }

  if (minimized) {
    return (
      <div
        style={{
          position: "fixed",
          top: 60,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 800,
          background: C.bg1 + "f4",
          border: `1px solid ${C.pri}55`,
          borderRadius: 8,
          backdropFilter: "blur(6px)",
          padding: "6px 12px",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          boxShadow: `0 8px 24px ${C.bg}cc`,
        }}
      >
        <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
          SYNC · Cycle {state.cycle}
        </span>
        <span style={{ fontSize: fs("xs"), color: C.muted }}>
          step {TAB_ORDER.indexOf(activeTab) + 1}/{TAB_ORDER.length}
        </span>
        <button
          onClick={() => setMinimized(false)}
          style={{
            padding: "5px 12px",
            borderRadius: 6,
            background: C.bg2,
            border: `1px solid ${C.pri}55`,
            color: C.pri,
            fontFamily: "inherit",
            fontSize: fs("sm"),
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Expand
        </button>
      </div>
    );
  }

  return (
  <>
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 800,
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
          border: `1px solid ${C.bd}`,
          borderRadius: 12,
          maxWidth: 820,
          width: "100%",
          overflow: "hidden",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "10px 20px",
            borderBottom: `1px solid ${C.bd}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ fontSize: fs("base"), fontWeight: 700, color: C.pri }}>
            SYNC AUDIT · Cycle {state.cycle} · Sync {state.syncNumber}
          </div>
          <button
            onClick={() => setMinimized(true)}
            title="Minimise — peek at the board"
            style={panelBtnStyle(C.muted, C)}
          >
            –
          </button>
        </div>

        {/* Tab strip */}
        <div
          style={{
            display: "flex",
            borderBottom: `1px solid ${C.bd}33`,
            background: C.bg2 + "55",
          }}
        >
          {TAB_ORDER.map((tab) => {
            const active = activeTab === tab;
            const idx = TAB_ORDER.indexOf(tab);
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                data-testid={`sync-tab-${tab}`}
                data-tutorial-id={`sync-tab-${tab}`}
                data-active={active ? "true" : "false"}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  background: active ? C.bg1 : "transparent",
                  border: "none",
                  borderBottom: active ? `2px solid ${C.pri}` : "2px solid transparent",
                  color: active ? C.pri5 : C.muted,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: fs("sm"),
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ opacity: 0.6, marginRight: 6 }}>{idx + 1}</span>
                {TAB_LABEL[tab]}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div style={{ minHeight: 360, maxHeight: 520, overflowY: "auto", padding: "16px 20px" }}>

        {/* ── REVIEW ─────────────────────────────────────── */}
        {activeTab === "review" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Two-up: jobs + overhead */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: C.bg2 + "55", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, marginBottom: 6 }}>DOCK JOBS</div>
                {(() => {
                  const completedThisBlock = state.jobsCompletedThisBlock > 0
                    ? state.jobsDiscard.slice(-state.jobsCompletedThisBlock)
                    : [];
                  // `lastBlockUnfinishedJobs` is the snapshot taken at
                  // sync entry — it's the just-ended block's leftover
                  // jobs, before next-block jobs get drawn into
                  // `activeJobs`.
                  const incomplete = state.lastBlockUnfinishedJobs ?? [];
                  const rows: { name: string; ok: boolean }[] = [
                    ...completedThisBlock.map((j) => ({ name: j.name, ok: true })),
                    ...incomplete.map((j) => ({ name: j.name, ok: false })),
                  ];
                  if (rows.length === 0) {
                    return <div style={{ fontSize: fs("xs"), color: C.muted, fontStyle: "italic" }}>No jobs assigned</div>;
                  }
                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      {rows.map((r, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: fs("sm"), lineHeight: 1.1 }}>
                          <span style={{ color: r.ok ? C.ok1 : C.err1, fontWeight: 800, width: 12, textAlign: "center" }}>
                            {r.ok ? "✓" : "✗"}
                          </span>
                          <span style={{ color: C.pri5 }}>{r.name}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                {state.jobsCompletedThisBlock < state.syncJobTarget && (
                  <div style={{ fontSize: fs("xs"), color: C.err1, marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <IconHazard color={C.err1} size="0.9em" /> STRIKE on continue
                  </div>
                )}
              </div>

              <div style={{ background: C.bg2 + "55", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, marginBottom: 6 }}>SYNC BUDGET</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: fs("sm"), color: C.muted, marginBottom: 2 }}>
                  <span>Deck Budget</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                    <Diamond value={effectiveBudget} size={16} />
                    {state.syncBudgetBonus > 0 && (
                      <span style={{ fontSize: fs("xs"), color: C.ok1 }}>+{state.syncBudgetBonus}</span>
                    )}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: fs("sm"), color: C.muted, marginBottom: 4 }}>
                  <span>Deck Cost</span>
                  <Diamond value={oh} size={16} bg={shortfall > 0 ? C.err0 : undefined} />
                </div>
                {shortfall > 0 ? (
                  <div style={{ fontSize: fs("sm"), color: C.err1 }}>
                    Over: <Diamond value={shortfall} size={14} bg={C.err0} />
                  </div>
                ) : (
                  <div style={{ fontSize: fs("sm"), color: C.ok1 }}>✓ OK</div>
                )}
              </div>
            </div>

            {/* Budget boost */}
            <div>
              <SectionLabel label="SPEND CREDITS TO BOOST BUDGET" />
              {budgetItems.map((item) => (
                <ShopRow key={item.id} item={item} state={state} onBuy={handleShopBuy} />
              ))}
              <div style={{ fontSize: fs("xs"), color: C.dim, marginTop: 4 }}>
                M1 → +1 budget for this audit. Refundable before continue.
              </div>
            </div>

            {/* Card additions */}
            <div>
              <SectionLabel label="ACQUIRE CARDS TO LOWER DECK COST" />
              {cardItems.map((item) => (
                <ShopRow key={item.id} item={item} state={state} onBuy={handleShopBuy} />
              ))}
            </div>
          </div>
        )}

        {/* ── EFFECTS ────────────────────────────────────── */}
        {activeTab === "effects" && (() => {
          const limit = pickLimit;
          const picksSoFar = state.syncRewardsPicked.length;
          const full = picksSoFar >= limit;
          return (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.06em" }}>
                {limit > 1 ? `CHOOSE ${limit} REWARDS` : "CHOOSE 1 REWARD"}
              </span>
              <span style={{ fontSize: fs("xs"), color: C.muted }}>
                {full
                  ? `${picksSoFar}/${limit} picked`
                  : `${picksSoFar}/${limit} picked · ${state.pendingSyncRewardOffers.length} option${state.pendingSyncRewardOffers.length === 1 ? "" : "s"}`}
              </span>
            </div>
            {state.pendingSyncRewardOffers.length === 0 ? (
              <div style={{ fontSize: fs("sm"), color: C.muted, fontStyle: "italic" }}>
                No reward offers this sync.
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {state.pendingSyncRewardOffers.map((rid) => {
                  const reward = getSyncReward(rid);
                  if (!reward) return null;
                  const isPicked = state.syncRewardsPicked.includes(rid);
                  const dimmed = full && !isPicked;
                  const disabled = isPicked || full || !onPickSyncReward;
                  return (
                    <button
                      key={rid}
                      data-testid={`sync-reward-${rid}`}
                      onClick={() => !disabled && onPickSyncReward?.(rid)}
                      disabled={disabled}
                      style={{
                        flex: "1 1 220px",
                        minWidth: 220,
                        maxWidth: 320,
                        padding: "12px 14px",
                        borderRadius: 8,
                        background: isPicked ? C.pri + "22" : C.bg1,
                        border: `2px solid ${isPicked ? C.pri : C.bd + "55"}`,
                        cursor: disabled ? "default" : "pointer",
                        opacity: dimmed ? 0.4 : 1,
                        textAlign: "left",
                        fontFamily: "inherit",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <RenderGlyphs parts={reward.glyph} />
                        <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5 }}>{reward.name}</span>
                      </div>
                      <div style={{ fontSize: fs("xs"), color: C.muted, lineHeight: 1.3 }}>{reward.desc}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          );
        })()}

        {/* ── SUPPLY ─────────────────────────────────────── */}
        {activeTab === "supply" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <SectionLabel label="CARD UPGRADES (PERMANENT)" />
              {upgradeItems.map((item) => (
                <ShopRow
                  key={item.id}
                  item={item}
                  state={state}
                  onBuy={handleShopBuy}
                  onPendingUpgrade={setPendingUpgradeId}
                  pendingUpgradeId={pendingUpgradeId}
                />
              ))}
            </div>
            <div>
              <SectionLabel label="BOARD UPGRADES (PERMANENT)" />
              {boardItems.map((item) => (
                <ShopRow key={item.id} item={item} state={state} onBuy={handleShopBuy} />
              ))}
            </div>
          </div>
        )}

        {/* ── TARGETS ────────────────────────────────────── */}
        {activeTab === "targets" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <SectionLabel label="UPCOMING DOCK JOBS" />
              {state.activeJobs.length === 0 ? (
                <div style={{ fontSize: fs("sm"), color: C.muted, fontStyle: "italic" }}>
                  Jobs will be drawn after Continue.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {state.activeJobs.map((j) => (
                    <div key={j.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: fs("sm") }}>
                      <span style={{ color: C.pri5, fontWeight: 700 }}>{j.name}</span>
                      <span style={{ color: C.muted, fontSize: fs("xs") }}>
                        progress {j.progress}/{j.target}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                <SectionLabel label="ROLLED EVENTS" />
                {state.syncDebug && (
                  <div style={{ fontSize: fs("xs"), color: C.dim, fontFamily: "monospace" }}>
                    b{state.syncDebug.budget}·max{state.syncDebug.maxEvents}·Σ{state.syncDebug.totalCost}
                  </div>
                )}
              </div>
              {state.appliedSyncEvents.length === 0 ? (
                <div style={{ fontSize: fs("sm"), color: C.dim }}>No events this sync.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {state.appliedSyncEvents.map((ev) => {
                    const isGood = ev.cost < 0;
                    const badgeColor = isGood ? C.ok1 : C.err1;
                    return (
                      <div key={ev.id} style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                        <span
                          style={{
                            fontSize: fs("micro"),
                            fontWeight: 700,
                            color: badgeColor,
                            border: `1px solid ${badgeColor}`,
                            borderRadius: 3,
                            padding: "1px 3px",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          {isGood ? ev.cost : `+${ev.cost}`}
                        </span>
                        <div>
                          <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5 }}>{ev.title}</span>
                          <span style={{ fontSize: fs("sm"), color: C.muted }}> — {ev.desc}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        </div>

        {/* Footer: Next button */}
        <div
          style={{
            padding: "10px 20px",
            borderTop: `1px solid ${C.bd}33`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: fs("xs"), color: C.muted }}>
            Step {TAB_ORDER.indexOf(activeTab) + 1} / {TAB_ORDER.length}
            {shortfall > 0 && (
              <span style={{ color: C.err1, marginLeft: 12 }}>
                <IconHazard color={C.err1} size="0.9em" /> Over budget by <Diamond value={shortfall} size={12} bg={C.err0} /> — penalty applies on continue
              </span>
            )}
          </span>
          {(() => {
            const idx = TAB_ORDER.indexOf(activeTab);
            const isLast = idx === TAB_ORDER.length - 1;
            const offers = state.pendingSyncRewardOffers ?? [];
            const picksDue = pickLimit - state.syncRewardsPicked.length;
            const needsRewardPick =
              activeTab === "effects" && offers.length > 0 && picksDue > 0;
            const blockedFinish = isLast && offers.length > 0 && picksDue > 0;
            const disabled = needsRewardPick || blockedFinish;
            const next = () => {
              if (disabled) return;
              if (isLast) onResolve();
              else setActiveTab(TAB_ORDER[idx + 1]);
            };
            return (
              <button
                onClick={next}
                disabled={disabled}
                data-testid="sync-next"
                data-tutorial-id="sync-next-btn"
                style={{
                  ...panelBtnStyle(disabled ? C.muted : C.pri, C),
                  padding: "8px 22px",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.5 : 1,
                }}
              >
                {disabled
                  ? "Pick a reward first"
                  : isLast
                    ? "Continue"
                    : "Next"}
              </button>
            );
          })()}
        </div>
      </div>
    </div>

    {pendingUpgradeItem && (
      <PileOverlay
        title={`${pendingUpgradeItem.title}: pick a card to upgrade (→ ${pendingUpgradeItem.rewardLabel.replace("{card}", "…")})`}
        cards={targetableCards}
        zoneColors={zoneColors}
        zIndex={1050}
        onClose={() => setPendingUpgradeId(null)}
        onSelect={(card) => handleCardPick(card.id)}
      />
    )}
  </>
  );
}
