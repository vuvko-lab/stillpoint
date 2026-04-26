/**
 * Right-side sidebar: dock job progress, overhead forecast, strike
 * indicators, the market list, Supply Requisition card, and spend-phase
 * action buttons. Reads from game state; all mutations are delegated to
 * the parent through callback props.
 */

import { INFLUENCE_CAP } from "../../lib/game-config";
import { SUPPLY_REQ_DEF } from "../../lib/game-data";
import type { GameState } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { SpBtn } from "../molecules/SpBtn";
import { MarketCardEntry } from "./MarketCardEntry";
import { fs } from "../../lib/fs";

interface RightPanelProps {
  state: GameState;
  canBuy: boolean;
  onOpenMarket: () => void;
  onDock: () => void;
  onFaction: (f: "corp" | "local" | "explorer") => void;
}

export function RightPanel({
  state: s,
  canBuy,
  onOpenMarket,
  onDock,
  onFaction,
}: RightPanelProps) {
  const C = usePalette();

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        width: 220,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 5,
        overflowY: "auto",
        padding: 6,
        background: "transparent",
        zIndex: 5,
      }}
    >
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
          POTENTIAL OPPORTUNITIES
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
      {s.market.map((c) => (
        <MarketCardEntry
          key={c.id}
          card={c}
          affordable={s.req >= c.rc}
          canBuy={canBuy}
        />
      ))}
      <MarketCardEntry
        card={{ ...SUPPLY_REQ_DEF, id: "reserve" }}
        affordable={s.req >= 2 && s.reserveBought < s.reserveMax}
        canBuy={canBuy}
      />
      {/* {canBuy && (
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
      )} */}
    </div>
  );
}
