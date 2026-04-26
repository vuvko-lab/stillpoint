/**
 * Top status bar: station title, cycle/phase/actions readout, resource
 * counters, and the Deck / Config buttons. Read-only projection of the
 * game state; callbacks drive the deck overlay and config modal from
 * the parent.
 */

import { useState } from "react";
import type { GameState } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import { Tip } from "../atoms/Tip";
import { IconDeck, IconHazard, IconMenu, IconAction } from "../atoms/icons";
import { ResourceChip } from "../molecules/ResourceChip";
import { BoardViewToggle } from "../molecules/BoardViewToggle";
import { StrikesIndicator } from "./StrikesIndicator";
import { useUIStore } from "../../stores/ui-store";
import { fs } from "../../lib/fs";

interface HeaderBarProps {
  state: GameState;
  showConfig: boolean;
  onOpenDeck: () => void;
  onToggleConfig: () => void;
  onOpenMenu: () => void;
}

export function HeaderBar({
  state: s,
  showConfig,
  onOpenDeck,
  onToggleConfig,
  onOpenMenu,
}: HeaderBarProps) {
  const C = usePalette();
  const [eventsOpen, setEventsOpen] = useState(false);
  const boardView = useUIStore((x) => x.boardView);
  const setBoardView = useUIStore((x) => x.setBoardView);

  const extraCostZones = Object.keys(s.zoneExtraCosts).map(
    (z) => `${z.toUpperCase()}: +${s.zoneExtraCosts[z].label}`,
  );
  const lockedZones = [
    ...new Set(Object.keys(s.lockedSlots).map((k) => k.split(":")[0])),
  ].flatMap((z) => {
    const key = Object.keys(s.lockedSlots).find((k) => k.startsWith(`${z}:`));
    return key ? [`${z.toUpperCase()}: ${s.lockedSlots[key]}`] : [];
  });
  const activeEventLines = [...extraCostZones, ...lockedZones];
  const activeEventCount = activeEventLines.length;

  const deckCount =
    s.crew.length +
    s.deck.length +
    s.hand.filter((c) => c.type === "OPP").length +
    s.discard.filter((c) => c.type !== "CREW").length;

  const phaseLabel =
    s.phase === "tutorial" ? "TUTORIAL" : s.phase.toUpperCase();
  const cycleLabel = s.cycle === 0 ? "Prep" : `Sync ${Math.ceil(s.cycle / 5)}/6`;
  const remaining = s.energy - s.used;
  const actionColor = remaining === 0 ? C.err1 : remaining === 1 ? C.warn1 : C.ok1;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6,
        position: "relative",
        zIndex: 910,
      }}
    >
      <button
        data-testid="menu-btn"
        onClick={onOpenMenu}
        style={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
          border: "none",
          color: C.muted,
          cursor: "pointer",
          borderRadius: 4,
          padding: 0,
          zIndex: 901,
        }}
      >
        <IconMenu color={C.muted} size="19px" />
      </button>
      <Tip tip="DS-4 STILLPOINT. Dock & Supply Station 4. Helene, Trojan Moon of Dione, Saturn System.">
        <div
          style={{
            fontSize: fs("lg"),
            fontWeight: 700,
            color: C.pri,
            letterSpacing: "-0.01em",
          }}
        >
          DS-4 STILLPOINT
        </div>
      </Tip>
      <div
        style={{
          display: "flex",
          gap: 12,
          fontSize: fs("sm"),
          fontWeight: 500,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Tip
          tip={`Cycle ${s.cycle} of 30. Sync happens every 5 cycles (next: cycle ${Math.ceil(s.cycle / 5) * 5}). Overhead is paid at sync.`}
        >
          <span
            data-testid="cycle-phase"
            data-cycle={s.cycle}
            data-phase={s.phase}
            style={{ color: C.muted }}
          >
            Cycle {s.cycle}/{s.cycle === 0 ? "—" : "30"} · {cycleLabel} ·{" "}
            {phaseLabel}
          </span>
        </Tip>
        {activeEventCount > 0 && (
          <div style={{ position: "relative" }}>
            <Tip tip={activeEventLines.join(" | ")}>
              <button
                onClick={() => setEventsOpen((v) => !v)}
                style={{
                  padding: "2px 7px",
                  borderRadius: 5,
                  fontSize: fs("xs"),
                  fontWeight: 700,
                  fontFamily: "inherit",
                  background: "#e8944a22",
                  border: `1px solid #e8944a88`,
                  color: "#e8944a",
                  cursor: "pointer",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <IconHazard color="#e8944a" size="0.95em" />
                  {activeEventCount}
                </span>
              </button>
            </Tip>
            {eventsOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: "50%",
                  transform: "translateX(-50%)",
                  minWidth: 200,
                  padding: "8px 12px",
                  borderRadius: 8,
                  background: "#1a1040f8",
                  border: `1px solid #e8944a55`,
                  backdropFilter: "blur(8px)",
                  boxShadow: "0 8px 24px #030230cc",
                  zIndex: 920,
                  pointerEvents: "none",
                }}
              >
                {activeEventLines.map((line, i) => (
                  <div key={i} style={{ fontSize: fs("xs"), color: "#e8944a", fontWeight: 600, lineHeight: 1.6 }}>
                    {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          gap: 10,
          fontSize: fs("sm"),
          fontWeight: 600,
          alignItems: "center",
        }}
      >
        <Tip
          tip={`${remaining} dispatch energy remaining this cycle out of ${s.energy} total.`}
        >
          <span
            data-tutorial-id="header-energy"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              color: actionColor,
              fontWeight: remaining === 0 ? 700 : 600,
              lineHeight: 1,
            }}
          >
            <IconAction color={actionColor} size="19px" />
            {remaining}/{s.energy}
          </span>
        </Tip>
        <span
          data-tutorial-id="header-resources"
          style={{ display: "inline-flex", alignItems: "center", gap: 10 }}
        >
          <ResourceChip code="S" value={s.scrap} testId="res-scrap" />
          <ResourceChip code="P" value={s.parts} testId="res-parts" />
          <ResourceChip code="T" value={s.tech} testId="res-tech" />
          <ResourceChip code="M" value={s.credits} testId="res-money" />
        </span>
        <StrikesIndicator strikes={s.strikes} />
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <button
          onClick={onOpenDeck}
          style={{
            padding: "3px 8px",
            borderRadius: 5,
            fontSize: fs("xs"),
            fontWeight: 600,
            fontFamily: "inherit",
            background: C.bg1,
            border: `1px solid ${C.bd}`,
            color: C.muted,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            lineHeight: 1,
          }}
        >
          <IconDeck color={C.muted} size="14px" />
          Deck ({deckCount})
        </button>
        <button
          onClick={onToggleConfig}
          style={{
            padding: "3px 8px",
            borderRadius: 5,
            fontSize: fs("xs"),
            fontWeight: 600,
            fontFamily: "inherit",
            background: showConfig ? C.pri + "20" : C.bg1,
            border: `1px solid ${showConfig ? C.pri + "55" : C.bd}`,
            color: showConfig ? C.pri : C.muted,
            cursor: "pointer",
          }}
        >
          ⚙ Config
        </button>
        <BoardViewToggle value={boardView} onChange={setBoardView} />
      </div>
    </div>
  );
}
