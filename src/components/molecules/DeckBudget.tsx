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
  const budget = state.deckBudget + state.syncBudgetBonus;
  const delta = budget - overhead;
  return (
    <Tip
      tip={`Deck budget is ${budget} *REQ*/*sync*. Your deck currently costs ${overhead} *REQ*/*sync*. At the *sync* you will have ways to temporarly decrese your deck cost. If you still be over budget, you are issued a *strike*.`}
    >
      <div
        style={{
          padding: "6px 10px",
          background: C.bg1,
          borderRadius: 6,
          border: `1px solid ${C.bd}`,
          display: "inline-flex",
          flexDirection: "column",
          gap: 2,
          minWidth: 200,
          marginTop: 14,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>DECK BUDGET</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Diamond value={budget} size={14} />
            <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted }}> / SYNC</span>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: fs("xs"), fontWeight: 700, color: C.muted, letterSpacing: "0.05em" }}>CURRENT COST</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Diamond value={overhead} size={14} bg={overhead > budget ? C.err0 : undefined} />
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
            ? <>Underbudget: {delta}</>
            : <>Overbudget: {-delta}</>}
        </div>
      </div>
    </Tip>
  );
}
