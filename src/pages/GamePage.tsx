/**
 * Top-level orchestrator for DS-4 STILLPOINT. Thin composition layer:
 * reads store values, wires the `useGameActions` + `useNarrative` hooks
 * to the extracted organisms, and owns the two view-only effects left
 * over after the hooks absorbed the action machinery — scrolling the
 * event log and resetting the narrative seen-set on a full restart.
 */

import { useCallback, useEffect, useRef } from "react";
import { C } from "../lib/colors";
import { NARRATIVES, ZONES } from "../lib/game-data";
import { calcOH } from "../lib/game-logic";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { useSettingsStore } from "../stores/settings-store";
import { useGameActions } from "../hooks/useGameActions";
import { useNarrative } from "../hooks/useNarrative";

import { GlobalStyles } from "../components/atoms/GlobalStyles";
import { HeaderBar } from "../components/organisms/HeaderBar";
import { ConfigPanel } from "../components/organisms/ConfigPanel";
import { GameOverScreen } from "../components/organisms/GameOverScreen";
import { BoardViewToggle } from "../components/molecules/BoardViewToggle";
import { MapBoard } from "../components/organisms/MapBoard";
import { ZonePanel } from "../components/organisms/ZonePanel";
import { RightPanel } from "../components/organisms/RightPanel";
import { LoggedRow } from "../components/molecules/LoggedRow";
import { HandArea } from "../components/organisms/HandArea";
import { PileOverlay } from "../components/organisms/PileOverlay";
import { DispatchConfirm } from "../components/organisms/DispatchConfirm";
import { NarrativePanel } from "../components/organisms/NarrativePanel";
import { TutorialBanner } from "../components/organisms/TutorialBanner";

const LIST_GROUPS: readonly (readonly string[])[] = [
  ["corp", "local", "explore"],
  ["market", "connect", "shop"],
  ["docks"],
];

export default function GamePage() {
  const s = useGameStore((x) => x.state);
  const resetGame = useGameStore((x) => x.reset);

  const pileView = useUIStore((x) => x.pileView);
  const setPileView = useUIStore((x) => x.setPileView);
  const cardAnim = useUIStore((x) => x.cardAnim);
  const dispatchId = useUIStore((x) => x.dispatchId);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const tutHighlight = useUIStore((x) => x.tutHighlight);
  const boardView = useUIStore((x) => x.boardView);
  const setBoardView = useUIStore((x) => x.setBoardView);
  const showConfig = useUIStore((x) => x.showConfig);
  const setShowConfig = useUIStore((x) => x.setShowConfig);
  const resetUI = useUIStore((x) => x.resetUI);

  const fontFamily = useSettingsStore((x) => x.fontFamily);
  const setFontFamily = useSettingsStore((x) => x.setFontFamily);
  const fontSize = useSettingsStore((x) => x.fontSize);
  const setFontSize = useSettingsStore((x) => x.setFontSize);
  const palette = useSettingsStore((x) => x.palette);
  const setPalette = useSettingsStore((x) => x.setPalette);
  const panelAnim = useSettingsStore((x) => x.panelAnim);
  const setPanelAnim = useSettingsStore((x) => x.setPanelAnim);
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  const setZoneColor = useSettingsStore((x) => x.setZoneColor);

  const actions = useGameActions();
  const { onChoice: onNarrativeChoice, resetSeen: resetNarrativeSeen } =
    useNarrative();

  const logRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [s.log.length]);

  const doRestart = useCallback(() => {
    resetGame();
    resetUI();
    resetNarrativeSeen();
  }, [resetGame, resetUI, resetNarrativeSeen]);

  const onChangePanelAnim = useCallback(
    (v: typeof panelAnim) => {
      setPanelAnim(v);
      setNarrative(null);
      setTimeout(
        () =>
          setNarrative(
            NARRATIVES.find((n) => n.id === "tut_intro") ?? NARRATIVES[0],
          ),
        50,
      );
    },
    [setPanelAnim, setNarrative],
  );

  const overhead = calcOH(s);
  const canBuy = s.phase === "spending";
  const gameOver = s.strikes >= 3 || s.cycle > 30;

  return (
    <div
      style={{
        height: "100vh",
        background: C.bg,
        color: C.pri5,
        display: "flex",
        flexDirection: "column",
        padding: "6px 10px",
        gap: 5,
        overflow: "hidden",
        fontFamily,
        fontSize,
      }}
    >
      <GlobalStyles />

      <HeaderBar
        state={s}
        canBuy={canBuy}
        showConfig={showConfig}
        onOpenDeck={() => setPileView("deck")}
        onToggleConfig={() => setShowConfig(!showConfig)}
      />

      {showConfig && (
        <ConfigPanel
          panelAnim={panelAnim}
          fontFamily={fontFamily}
          fontSize={fontSize}
          palette={palette}
          onClose={() => setShowConfig(false)}
          onRestart={doRestart}
          onChangeFontFamily={setFontFamily}
          onChangeFontSize={setFontSize}
          onChangePanelAnim={onChangePanelAnim}
          onChangePalette={setPalette}
        />
      )}

      {gameOver ? (
        <GameOverScreen terminated={s.strikes >= 3} onRestart={doRestart} />
      ) : (
        <>
          <div
            style={{
              display: "flex",
              gap: 6,
              flex: 1,
              minHeight: 0,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <BoardViewToggle value={boardView} onChange={setBoardView} />

            {boardView === "map" ? (
              <MapBoard
                state={s}
                sel={s.sel}
                onPlace={actions.doPlace}
                zoneColors={zoneColors}
                onColorChange={setZoneColor}
                tutHighlight={tutHighlight}
              />
            ) : (
              <>
                {LIST_GROUPS.map((group, gi) => (
                  <div
                    key={gi}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 5,
                      flex: 1,
                      minWidth: gi === 0 ? 190 : 170,
                      overflowY: "auto",
                    }}
                  >
                    {group.map((zid) => {
                      const zone = ZONES.find((x) => x.id === zid);
                      if (!zone) return null;
                      return (
                        <ZonePanel
                          key={zid}
                          zone={zone}
                          state={s}
                          sel={s.sel}
                          onPlace={actions.doPlace}
                          zoneColor={zoneColors[zid]}
                          onColorChange={setZoneColor}
                        />
                      );
                    })}
                  </div>
                ))}
              </>
            )}

            <RightPanel
              state={s}
              overhead={overhead}
              canBuy={canBuy}
              onBuy={actions.doBuy}
              onDock={actions.doDock}
              onFaction={actions.doFaction}
            />
          </div>

          <LoggedRow logged={s.logged} />

          <HandArea
            state={s}
            cardAnim={cardAnim}
            dispatchId={dispatchId}
            tutHighlight={tutHighlight}
            zoneColors={zoneColors}
            onSelect={actions.doSel}
            onLog={actions.doLog}
            onEnd={actions.doEnd}
            onOpenDraw={() => setPileView("draw")}
            onOpenDiscard={() => setPileView("discard")}
          />

          <div
            ref={logRef}
            style={{
              maxHeight: 48,
              overflowY: "auto",
              padding: "4px 10px",
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 500,
              color: C.muted,
              lineHeight: 1.5,
              flexShrink: 0,
            }}
          >
            {s.log.slice(-4).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>

          {pileView === "draw" && (
            <PileOverlay
              title="Draw Pile"
              cards={s.deck}
              onClose={() => setPileView(null)}
              zoneColors={zoneColors}
            />
          )}
          {pileView === "discard" && (
            <PileOverlay
              title="Discard Pile"
              cards={s.discard}
              onClose={() => setPileView(null)}
              zoneColors={zoneColors}
            />
          )}
          {pileView === "deck" && (
            <PileOverlay
              title="Full Deck"
              cards={[
                ...s.crew,
                ...s.deck,
                ...s.hand.filter((c) => c.type === "OPP"),
                ...s.discard.filter((c) => c.type !== "CREW"),
                ...s.placed.map((p) => p.card).filter((c) => c.type === "OPP"),
                ...s.logged.filter((c) => c.type === "OPP"),
              ]}
              onClose={() => setPileView(null)}
              zoneColors={zoneColors}
            />
          )}

          <DispatchConfirm
            pending={s.pendingDispatch}
            state={s}
            onAccept={actions.doDispatchAccept}
            onDecline={actions.doDispatchDecline}
          />

          <NarrativePanel
            narrative={narrative}
            onChoice={onNarrativeChoice}
            animStyle={panelAnim}
          />

          <TutorialBanner highlight={tutHighlight} sel={s.sel} />
        </>
      )}
    </div>
  );
}
