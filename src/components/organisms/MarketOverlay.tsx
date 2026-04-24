import { useState } from "react";
import type { GameState } from "../../lib/types";
import type { HexColor } from "../../lib/colors";
import { usePalette } from "../../stores/settings-store";
import { CardComp } from "../molecules/CardComp";
import { Diamond } from "../atoms/Diamond";
import { G } from "../atoms/G";
import { Tip } from "../atoms/Tip";
import { fs } from "../../lib/fs";

interface MarketOverlayProps {
  state: GameState;
  zoneColors: Record<string, HexColor>;
  onBuy: (id: string) => void;
  onClose: () => void;
}

export function MarketOverlay({ state: s, zoneColors, onBuy, onClose }: MarketOverlayProps) {
  const C = usePalette();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const canAfford = (rc: number) => s.req >= rc;

  const handleBuy = (id: string) => {
    setPurchasingId(id);
    setTimeout(() => {
      onBuy(id);
      setPurchasingId(null);
    }, 350);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(3,2,48,0.88)",
        backdropFilter: "blur(4px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        cursor: "pointer",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.bg1,
          border: `1px solid ${C.bd}`,
          borderRadius: 12,
          padding: "16px 20px",
          maxWidth: 960,
          width: "100%",
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          cursor: "default",
          boxShadow: `0 16px 48px ${C.bg}cc`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: fs("md"), fontWeight: 700, color: C.pri }}>
              Market
            </span>
            <Tip tip="Requisition available this spending phase. Spend it to buy cards or upgrade.">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 12px",
                  borderRadius: 6,
                  background: C.bg2,
                  border: `1px solid ${C.bd}`,
                }}
              >
                <Diamond value={s.req} size={18} />
                <span style={{ fontSize: fs("sm"), fontWeight: 700, color: C.pri5 }}>
                  {s.req} Req available
                </span>
              </div>
            </Tip>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: C.muted,
              fontSize: fs("lg"),
              cursor: "pointer",
              fontFamily: "inherit",
              padding: "4px 8px",
            }}
          >
            ✕
          </button>
        </div>

        {/* Cards grid */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          {s.market.length === 0 ? (
            <div style={{ color: C.muted, fontSize: fs("base"), textAlign: "center", padding: 32 }}>
              Market is empty
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
                justifyContent: "center",
                padding: "4px 0 16px",
              }}
            >
              {s.market.map((c) => {
                const ok = canAfford(c.rc);
                return (
                  <div key={c.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div style={{ opacity: ok ? 1 : 0.45, transition: "opacity 0.15s" }}>
                      <CardComp card={c} zoneColors={zoneColors} anim={purchasingId === c.id ? "dispatch" : ""} />
                    </div>
                    <button
                      onClick={() => ok && !purchasingId && handleBuy(c.id)}
                      disabled={!ok}
                      style={{
                        width: "100%",
                        padding: "6px 12px",
                        borderRadius: 6,
                        fontSize: fs("sm"),
                        fontWeight: 700,
                        fontFamily: "inherit",
                        cursor: ok ? "pointer" : "not-allowed",
                        background: ok ? C.pri + "18" : "transparent",
                        border: `1px solid ${ok ? C.pri + "66" : C.bd + "44"}`,
                        color: ok ? C.pri : C.muted,
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <Diamond value={c.rc} size={14} />
                      {ok ? "Buy" : `Need ${c.rc} Req`}
                    </button>
                  </div>
                );
              })}

              {/* Supply Req */}
              {(() => {
                const ok = s.req >= 2 && s.reserveBought < s.reserveMax;
                return (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 200,
                        height: 280,
                        borderRadius: 12,
                        background: C.bg2,
                        border: `1px dashed ${ok ? C.pri + "55" : C.bd}`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        opacity: ok ? 1 : 0.45,
                      }}
                    >
                      <Diamond value={2} size={28} />
                      <div style={{ fontSize: fs("base"), fontWeight: 700, color: C.pri5 }}>Supply Req.</div>
                      <div style={{ fontSize: fs("sm"), color: C.muted }}>
                        +2<G t="M" /> overhead
                      </div>
                      <div style={{ fontSize: fs("xs"), color: C.dim }}>
                        {s.reserveBought}/{s.reserveMax} used
                      </div>
                    </div>
                    <button
                      onClick={() => ok && !purchasingId && handleBuy("reserve")}
                      disabled={!ok}
                      style={{
                        width: "100%",
                        padding: "6px 12px",
                        borderRadius: 6,
                        fontSize: fs("sm"),
                        fontWeight: 700,
                        fontFamily: "inherit",
                        cursor: ok ? "pointer" : "not-allowed",
                        background: ok ? C.pri + "18" : "transparent",
                        border: `1px solid ${ok ? C.pri + "66" : C.bd + "44"}`,
                        color: ok ? C.pri : C.muted,
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <Diamond value={2} size={14} />
                      {ok ? "Buy" : s.reserveBought >= s.reserveMax ? "Limit reached" : "Need 2 Req"}
                    </button>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
