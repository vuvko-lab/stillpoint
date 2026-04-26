/**
 * Deck-budget summary: shows the per-sync budget, current overhead,
 * and the under/over delta. Used inline under the Corporate zone.
 */

import type { GameState } from "../../lib/types";
import { calcOH } from "../../lib/deck";
import { fs } from "../../lib/fs";
import { usePalette } from "../../stores/settings-store";
import { Diamond } from "../atoms/Diamond";
import { Tip } from "../atoms/Tip";

interface DeckBudgetProps {
  state: GameState;
  overhead?: number;
}

export function DeckBudget({ state, overhead: ohProp }: DeckBudgetProps) {
  const C = usePalette();
  const overhead = ohProp ?? calcOH(state);
  const delta = state.deckBudget - overhead;
  return (
    <Tip
      block
      tip={`Deck budget is ${state.deckBudget} *REQ*/*sync*. Your deck currently costs ${overhead} *REQ*/*sync*. At the *sync* you will have ways to temporarly decrese your deck cost. If you still be over budget, you are issued a *strike*.`}
    >
      <div
        style={{
          width: "100%",
          padding: "6px 8px",
          background: C.bg1,
          borderRadius: 6,
          border: `1px solid ${C.bd}`,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>DECK BUDGET</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Diamond value={state.deckBudget} size={16} />
            <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted }}> / SYNC</span>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>CURRENT COST</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Diamond value={overhead} size={16} bg={overhead > state.deckBudget ? C.err0 : undefined} />
            <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted }}> / SYNC</span>
          </span>
        </div>
        <div
          style={{
            fontSize: fs("xs"),
            fontWeight: 700,
            color: delta >= 0 ? C.ok1 : C.err1,
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 3,
          }}
        >
          {delta >= 0
            ? <>Under: <Diamond value={delta} size={14} /></>
            : <>Over: <Diamond value={-delta} size={14} bg={C.err0} /></>}
        </div>
      </div>
    </Tip>
  );
}
