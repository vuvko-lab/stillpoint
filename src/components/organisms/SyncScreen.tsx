/**
 * Full-screen sync audit overlay. Shows dock job performance preview,
 * overhead calculation, applied roguelike events, and a data-driven
 * shop with four categories: budget boosts, card additions, card upgrades
 * (player picks a target card), and permanent board upgrades.
 */

import * as Tooltip from "@radix-ui/react-tooltip";
import { useMemo, useState } from "react";
import { calcOH } from "../../lib/deck";
import { SYNC_SHOP } from "../../lib/sync-shop";
import type { Card, GameState, SyncShopDef } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { SURVIVAL_CONFIG } from "../../lib/sync-events";
import { Diamond } from "../atoms/Diamond";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { CardComp } from "../molecules/CardComp";
import { CardTooltip } from "../molecules/CardTooltip";
import { PileOverlay } from "./PileOverlay";
import { fs } from "../../lib/fs";

interface SyncScreenProps {
  state: GameState;
  onResolve: () => void;
  onTakeShopItem: (itemId: string, targetCardId?: string) => void;
  onRefundShopItem: (itemId: string) => void;
}

// ── Sub-components ─────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  const C = usePalette();
  return (
    <div style={{ fontSize: fs(10), fontWeight: 700, color: C.muted, marginBottom: 6, letterSpacing: "0.08em" }}>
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
        fontSize: fs(11),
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

function CardNameLink({ card }: { card: Card }) {
  const C = usePalette();
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  return (
    <Tooltip.Root delayDuration={80}>
      <Tooltip.Trigger asChild>
        <span
          style={{
            color: C.pri,
            textDecoration: "underline",
            textDecorationColor: C.pri + "77",
            fontSize: "inherit",
            fontFamily: "inherit",
            fontWeight: 600,
            cursor: "default",
          }}
        >
          {card.name}
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          style={{
            display: "flex",
            gap: 12,
            background: C.bg2,
            border: `1px solid ${C.pri}55`,
            borderRadius: 8,
            padding: 12,
            zIndex: 2000,
            boxShadow: `0 8px 32px ${C.bg}cc`,
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <CardComp card={card} zoneColors={zoneColors} />
          </div>
          <div style={{ width: 300, overflowY: "auto", maxHeight: 400 }}>
            <CardTooltip card={card} zoneColors={zoneColors} />
          </div>
          <Tooltip.Arrow style={{ fill: C.bg2 }} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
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
        <span style={{ fontSize: fs(13), fontWeight: 600, color: C.pri5 }}>{item.title}</span>
        <span style={{ fontSize: fs(12), color: C.muted, marginLeft: 6 }}>
          <RenderGlyphs parts={item.costGlyph} />
        </span>
        {item.kind !== "budget" && (
          <span style={{ fontSize: fs(12), color: C.dim, marginLeft: 6 }}>
            {"→ "}
            <RewardLabel label={item.rewardLabel} rewardCard={item.rewardCard} />
          </span>
        )}
        {purchases > 0 && item.kind !== "board" && (
          <span style={{ fontSize: fs(10), color: C.ok1, marginLeft: 6 }}>×{purchases}</span>
        )}
      </div>

      {item.kind === "budget" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <ShopBtn
            label="−"
            disabled={purchases === 0}
            onClick={() => onBuy(`__refund__${item.id}`)}
          />
          <span style={{ fontSize: fs(13), fontWeight: 700, color: C.pri5, minWidth: 18, textAlign: "center" }}>
            {purchases}
          </span>
          <ShopBtn label="+" disabled={!canAfford} onClick={() => onBuy(item.id)} />
        </div>
      ) : item.kind === "upgrade" ? (
        alreadyBoard ? (
          <span style={{ fontSize: fs(11), color: C.ok1 }}>✓ Active</span>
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
          <span style={{ fontSize: fs(11), color: C.ok1 }}>✓ Active</span>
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

export function SyncScreen({ state, onResolve, onTakeShopItem, onRefundShopItem }: SyncScreenProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  const [pendingUpgradeId, setPendingUpgradeId] = useState<string | null>(null);

  const dockPassed = state.jobsCompletedThisBlock >= state.syncJobTarget;
  const oh = useMemo(() => calcOH(state), [state]);
  const effectiveBudget = state.deckBudget + state.syncBudgetBonus;
  const shortfall = Math.max(0, oh - effectiveBudget);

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
          border: `1px solid ${C.pri}44`,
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
            background: `linear-gradient(135deg, ${C.pri}22, ${C.bg}dd)`,
            padding: "10px 20px",
            borderBottom: `1px solid ${C.pri}44`,
          }}
        >
          <div style={{ fontSize: fs(14), fontWeight: 700, color: C.pri5 }}>
            SYNC AUDIT · Cycle {state.cycle} · Sync {state.syncNumber}
          </div>
        </div>

        {/* Two-column layout: left = status, right = shop */}
        <div style={{ display: "flex", minHeight: 0 }}>

          {/* Left column: dock + overhead + events */}
          <div
            style={{
              width: 280,
              flexShrink: 0,
              borderRight: `1px solid ${C.pri}44`,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Dock + Overhead */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: `1px solid ${C.pri}44` }}>
              <div style={{ padding: "12px 14px", borderRight: `1px solid ${C.pri}44` }}>
                <div style={{ fontSize: fs(10), fontWeight: 700, color: C.muted, marginBottom: 4 }}>DOCK JOBS</div>
                <div style={{ fontSize: fs(20), fontWeight: 700, color: C.pri5, marginBottom: 2 }}>
                  {state.jobsCompletedThisBlock}/{state.syncJobTarget}
                </div>
                {dockPassed ? (
                  <div style={{ fontSize: fs(11), color: C.ok1 }}>✓ Pass · +{SURVIVAL_CONFIG.syncPassBonus}M</div>
                ) : (
                  <div style={{ fontSize: fs(11), color: C.err1 }}>⚠ Fail · STRIKE</div>
                )}
              </div>
              <div style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: fs(10), fontWeight: 700, color: C.muted, marginBottom: 4 }}>OVERHEAD</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: fs(12), color: C.muted, marginBottom: 2 }}>
                  <span>Budget</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                    <Diamond value={effectiveBudget} size={16} />
                    {state.syncBudgetBonus > 0 && (
                      <span style={{ fontSize: fs(10), color: C.ok1 }}>+{state.syncBudgetBonus}</span>
                    )}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: fs(12), color: C.muted, marginBottom: 4 }}>
                  <span>Cost</span>
                  <Diamond value={oh} size={16} bg={shortfall > 0 ? C.err0 : undefined} />
                </div>
                {shortfall > 0 ? (
                  <div style={{ fontSize: fs(12), color: C.err1 }}>
                    Over: <Diamond value={shortfall} size={14} bg={C.err0} />
                  </div>
                ) : (
                  <div style={{ fontSize: fs(12), color: C.ok1 }}>✓ OK</div>
                )}
              </div>
            </div>

            {/* Event log */}
            <div style={{ padding: "12px 14px", flex: 1, overflowY: "auto" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                <div style={{ fontSize: fs(10), fontWeight: 700, color: C.muted }}>EVENT LOG</div>
                {state.syncDebug && (
                  <div style={{ fontSize: fs(9), color: C.dim, fontFamily: "monospace" }}>
                    b{state.syncDebug.budget}·max{state.syncDebug.maxEvents}·Σ{state.syncDebug.totalCost}
                  </div>
                )}
              </div>
              {state.appliedSyncEvents.length === 0 ? (
                <div style={{ fontSize: fs(12), color: C.dim }}>No events this sync.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {state.appliedSyncEvents.map((ev) => {
                    const isGood = ev.cost < 0;
                    const badgeColor = isGood ? C.ok1 : C.err1;
                    return (
                      <div key={ev.id} style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                        <span
                          style={{
                            fontSize: fs(9),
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
                          <span style={{ fontSize: fs(12), fontWeight: 700, color: C.pri5 }}>{ev.title}</span>
                          <span style={{ fontSize: fs(12), color: C.muted }}> — {ev.desc}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right column: shop */}
          <div style={{ flex: 1, padding: "14px 18px", overflowY: "auto", maxHeight: 480 }}>
            <div style={{ fontSize: fs(13), fontWeight: 700, color: C.pri5, marginBottom: 12 }}>
              SUPPLY STOP
            </div>

            {/* Budget boost */}
            <SectionLabel label="BUDGET BOOST" />
            {budgetItems.map((item) => (
              <ShopRow
                key={item.id}
                item={item}
                state={state}
                onBuy={handleShopBuy}
              />
            ))}
            <div style={{ fontSize: fs(10), color: C.dim, marginBottom: 12, marginTop: 2 }}>
              1M → +1 budget for this audit. Refundable before you continue.
            </div>

            {/* Card additions */}
            <SectionLabel label="CARD ACQUISITIONS" />
            {cardItems.map((item) => (
              <ShopRow
                key={item.id}
                item={item}
                state={state}
                onBuy={handleShopBuy}
              />
            ))}
            <div style={{ marginBottom: 12 }} />

            {/* Card upgrades */}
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

            <div style={{ marginBottom: 12 }} />

            {/* Board upgrades */}
            <SectionLabel label="BOARD UPGRADES (PERMANENT)" />
            {boardItems.map((item) => (
              <ShopRow
                key={item.id}
                item={item}
                state={state}
                onBuy={handleShopBuy}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "10px 20px",
            borderTop: `1px solid ${C.pri}44`,
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 12,
          }}
        >
          {shortfall > 0 && (
            <span style={{ fontSize: fs(12), color: C.err1 }}>
              ⚠ Over budget by <Diamond value={shortfall} size={14} bg={C.err0} /> — use budget boost or accept penalty
            </span>
          )}
          <button
            onClick={onResolve}
            style={{
              padding: "8px 20px",
              background: C.pri,
              color: C.bg,
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: fs(13),
              cursor: "pointer",
            }}
          >
            Continue →
          </button>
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
