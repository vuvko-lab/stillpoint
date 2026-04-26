/**
 * Modal for optional dispatch effects. Two shapes: a single accept/decline
 * confirmation, or a multi-choice picker (e.g. Trade Negotiation). Options
 * that fail their `check` are disabled.
 */

import type { GameState, PendingDispatch } from "../../lib/types";
import { usePalette, useSettingsStore } from "../../stores/settings-store";
import { RenderGlyphs } from "../atoms/RenderGlyphs";
import { MarketCycleSelector } from "./MarketCycleSelector";
import { CardPickerPanel } from "./CardPickerPanel";
import { fs } from "../../lib/fs";

interface DispatchConfirmProps {
  pending: PendingDispatch | null;
  state: GameState;
  onAccept: (optIdx?: number) => void;
  onDecline: () => void;
}

export function DispatchConfirm({
  pending,
  state,
  onAccept,
  onDecline,
}: DispatchConfirmProps) {
  const C = usePalette();
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  if (!pending) return null;
  const options = "options" in pending ? pending.options : undefined;
  const hasOptions = !!options && options.length > 0;
  const isMarketCycle = pending.card.name.includes("(Market Cycle)");

  // Show market cycle selector instead of regular dispatch confirm
  if (isMarketCycle) {
    return (
      <MarketCycleSelector
        cards={state.market}
        onSelect={(idx) => onAccept(idx)}
        onCancel={onDecline}
      />
    );
  }

  // When all options represent individual cards, use the shared picker
  // panel — same UI for discard / cycle / burn / future multi-select flows.
  const isCardPick = hasOptions && options!.every((o) => !!o.card);
  if (isCardPick && options) {
    const cards = options.map((o) => o.card!);
    return (
      <CardPickerPanel
        title={pending.card.name}
        effect={pending.desc}
        cards={cards}
        zoneColors={zoneColors}
        onConfirm={(picked) => {
          // Single-select for now: apply each picked card's option fn.
          // useGameActions only consumes one index per pendingDispatch
          // entry, so multi-pick will need a per-card resolver later.
          const card = picked[0];
          if (!card) return;
          const idx = options.findIndex((o) => o.card!.id === card.id);
          if (idx >= 0) onAccept(idx);
        }}
        onCancel={onDecline}
      />
    );
  }

  return (
    <div
      data-testid="dispatch-modal"
      data-tutorial-id="dispatch-confirm-panel"
      data-dispatch-card={pending.card.id}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(3,2,48,0.80)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          background: C.bg1,
          border: `1px solid ${C.pri}44`,
          borderRadius: 12,
          padding: "20px 24px",
          maxWidth: 400,
          width: "100%",
          textAlign: "center",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        <div
          style={{
            fontSize: fs("base"),
            fontWeight: 700,
            color: C.pri5,
            marginBottom: 4,
          }}
        >
          {pending.card.name}
        </div>
        <div style={{ fontSize: fs("sm"), color: C.muted, marginBottom: 12 }}>
          {hasOptions ? "Choose dispatch effect:" : pending.kind === "log" ? "Activate log effect?" : "Activate dispatch effect?"}
        </div>

        {hasOptions && options ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginBottom: 16,
            }}
          >
            {options.map((opt, i) => {
              const canDo = opt.check(state);
              return (
                <button
                  key={i}
                  data-testid={`dispatch-option-${i}`}
                  onClick={() => canDo && onAccept(i)}
                  disabled={!canDo}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 8,
                    fontFamily: "inherit",
                    fontSize: fs("base"),
                    fontWeight: 600,
                    cursor: canDo ? "pointer" : "default",
                    background: canDo ? C.pri + "15" : "transparent",
                    border: `2px solid ${canDo ? C.pri : C.bd + "44"}`,
                    color: canDo ? C.pri5 : C.muted + "55",
                    transition: "all 0.15s",
                  }}
                >
                  <RenderGlyphs parts={opt.label} />
                </button>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              fontSize: fs("md"),
              fontWeight: 600,
              color: C.pri5,
              marginBottom: 16,
              padding: "10px 16px",
              background: C.tn2,
              borderRadius: 8,
              display: "inline-block",
            }}
          >
            <RenderGlyphs parts={pending.desc} />
          </div>
        )}

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          {!hasOptions && (
            <button
              data-testid="dispatch-accept"
              onClick={() => onAccept()}
              style={{
                padding: "8px 24px",
                borderRadius: 8,
                fontFamily: "inherit",
                fontSize: fs("base"),
                fontWeight: 700,
                cursor: "pointer",
                background: C.pri + "20",
                border: `2px solid ${C.pri}`,
                color: C.pri,
              }}
            >
              Accept
            </button>
          )}
          <button
            data-testid="dispatch-decline"
            onClick={onDecline}
            style={{
              padding: "8px 24px",
              borderRadius: 8,
              fontFamily: "inherit",
              fontSize: fs("base"),
              fontWeight: 700,
              cursor: "pointer",
              background: "transparent",
              border: `2px solid ${C.bd}`,
              color: C.muted,
            }}
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
