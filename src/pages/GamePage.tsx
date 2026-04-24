/**
 * Top-level orchestrator for DS-4 STILLPOINT. Thin composition layer:
 * reads store values, wires the `useGameActions` + `useNarrative` hooks
 * to the extracted organisms, and owns the restart flow that resets
 * every store alongside the narrative seen-set.
 */

import { useCallback, useEffect, useRef } from "react";
import { ZONES } from "../lib/game-data";
import { calcOH } from "../lib/deck";
import { saveGame } from "../lib/save-load";
import { track } from "../lib/analytics";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { usePalette, useSettingsStore } from "../stores/settings-store";
import { useGameActions } from "../hooks/useGameActions";
import { useNarrative } from "../hooks/useNarrative";
import { useMusic } from "../hooks/useMusic";

import { GlobalStyles } from "../components/atoms/GlobalStyles";
import { LoadingScreen } from "../components/organisms/LoadingScreen";
import { MainMenu } from "../components/organisms/MainMenu";
import { CreditsPanel } from "../components/organisms/CreditsPanel";
import { AboutPanel } from "../components/organisms/AboutPanel";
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
import { MarketOverlay } from "../components/organisms/MarketOverlay";
import { SyncScreen } from "../components/organisms/SyncScreen";
import { PromotionScreen } from "../components/organisms/PromotionScreen";
import { NarrativePanel } from "../components/organisms/NarrativePanel";
import { TutorialBanner } from "../components/organisms/TutorialBanner";

const LIST_GROUPS: readonly (readonly string[])[] = [
  ["corp", "local", "explore"],
  ["market", "connect", "shop"],
  ["docks"],
];

export default function GamePage() {
  const s = useGameStore((x) => x.state);
  const applyState = useGameStore((x) => x.apply);
  const resetGame = useGameStore((x) => x.reset);
  const loadFromSave = useGameStore((x) => x.loadFromSave);
  const resetVersion = useGameStore((x) => x.resetVersion);

  const screen = useUIStore((x) => x.screen);
  useMusic(screen);

  const showMenu = useUIStore((x) => x.showMenu);
  const setScreen = useUIStore((x) => x.setScreen);
  const setShowMenu = useUIStore((x) => x.setShowMenu);
  const pileView = useUIStore((x) => x.pileView);
  const setPileView = useUIStore((x) => x.setPileView);
  const cardAnim = useUIStore((x) => x.cardAnim);
  const newCardIds = useUIStore((x) => x.newCardIds);
  const discardingCardId = useUIStore((x) => x.discardingCardId);
  const dispatchId = useUIStore((x) => x.dispatchId);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const tutHighlight = useUIStore((x) => x.tutHighlight);
  const boardView = useUIStore((x) => x.boardView);
  const setBoardView = useUIStore((x) => x.setBoardView);
  const showConfig = useUIStore((x) => x.showConfig);
  const setShowConfig = useUIStore((x) => x.setShowConfig);
  const showCredits = useUIStore((x) => x.showCredits);
  const showAbout = useUIStore((x) => x.showAbout);
  const showMarket = useUIStore((x) => x.showMarket);
  const setShowMarket = useUIStore((x) => x.setShowMarket);
  const resetUI = useUIStore((x) => x.resetUI);

  const fontFamily = useSettingsStore((x) => x.fontFamily);
  const setFontFamily = useSettingsStore((x) => x.setFontFamily);
  const fontSize = useSettingsStore((x) => x.fontSize);
  const setFontSize = useSettingsStore((x) => x.setFontSize);
  const paletteConfig = useSettingsStore((x) => x.paletteConfig);
  const setPalettePreset = useSettingsStore((x) => x.setPalettePreset);
  const setPaletteCustom = useSettingsStore((x) => x.setPaletteCustom);
  const panelAnim = useSettingsStore((x) => x.panelAnim);
  const setPanelAnim = useSettingsStore((x) => x.setPanelAnim);
  const narrativeSpeed = useSettingsStore((x) => x.narrativeSpeed);
  const setNarrativeSpeed = useSettingsStore((x) => x.setNarrativeSpeed);
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  const setZoneColor = useSettingsStore((x) => x.setZoneColor);
  const musicVolume = useSettingsStore((x) => x.musicVolume);
  const musicMuted = useSettingsStore((x) => x.musicMuted);
  const musicPauseOnFocusLost = useSettingsStore((x) => x.musicPauseOnFocusLost);
  const setMusicVolume = useSettingsStore((x) => x.setMusicVolume);
  const setMusicMuted = useSettingsStore((x) => x.setMusicMuted);
  const setMusicPauseOnFocusLost = useSettingsStore((x) => x.setMusicPauseOnFocusLost);

  const actions = useGameActions();
  const {
    onChoice: onNarrativeChoice,
    resetSeen: resetNarrativeSeen,
    previewKnot,
  } = useNarrative();

  const doRestart = useCallback(() => {
    resetGame(s.mode);
    resetUI();
    resetNarrativeSeen();
  }, [resetGame, resetUI, resetNarrativeSeen, s.mode]);

  const startStory = useCallback(() => {
    resetGame("story");
    resetUI();
    resetNarrativeSeen();
    setScreen("game");
    setShowMenu(false);
  }, [resetGame, resetUI, resetNarrativeSeen, setScreen, setShowMenu]);

  const startSurvival = useCallback(() => {
    resetGame("survival");
    resetUI();
    resetNarrativeSeen();
    setScreen("game");
    setShowMenu(false);
  }, [resetGame, resetUI, resetNarrativeSeen, setScreen, setShowMenu]);

  const doFullRestart = useCallback(() => {
    resetGame("story");
    resetUI();
    resetNarrativeSeen();
    setScreen("menu");
  }, [resetGame, resetUI, resetNarrativeSeen, setScreen]);

  const makeContinue = useCallback((mode: "story" | "survival") => () => {
    import("../lib/save-load").then(({ loadGame }) => {
      const saved = loadGame(mode);
      if (!saved) return;
      loadFromSave(saved);
      resetUI();
      setScreen("game");
      setShowMenu(false);
    });
  }, [loadFromSave, resetUI, setScreen, setShowMenu]);

  const onChangePanelAnim = useCallback(
    (v: typeof panelAnim) => {
      setPanelAnim(v);
      setNarrative(null);
      setTimeout(() => previewKnot("tut_intro"), 50);
    },
    [setPanelAnim, setNarrative, previewKnot],
  );

  const C = usePalette();
  const overhead = calcOH(s);
  const canBuy = s.phase === "spending";
  const gameOver = s.strikes >= 3 || (!s.cycleCapLifted && s.cycle > 30);
  const showPromotion = s.phase === "sync" && s.cycle === 30 && !s.cycleCapLifted;

  // Save on every new cycle (cycle > 0, not during tutorial)
  const prevCycleRef = useRef(s.cycle);
  useEffect(() => {
    if (s.cycle > 0 && s.cycle !== prevCycleRef.current && !gameOver) {
      prevCycleRef.current = s.cycle;
      saveGame(s);
    }
  }, [s.cycle]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track game over once
  const gameOverTrackedRef = useRef(false);
  useEffect(() => {
    if (gameOver && !gameOverTrackedRef.current) {
      gameOverTrackedRef.current = true;
      track({
        kind: "game_over",
        mode: s.mode,
        cycles: s.cycle,
        cause: s.strikes >= 3 ? "strikes" : "cycle_limit",
      });
    }
    if (!gameOver) gameOverTrackedRef.current = false;
  }, [gameOver]); // eslint-disable-line react-hooks/exhaustive-deps

  // Loading screen
  if (screen === "loading") {
    return (
      <>
        <GlobalStyles />
        <LoadingScreen />
      </>
    );
  }

  // Main menu
  if (screen === "menu") {
    return (
      <div
        style={{
          height: "100vh",
          background: C.bg,
          color: C.pri5,
          display: "flex",
          fontFamily,
        }}
      >
        <GlobalStyles />
        <MainMenu
          standalone
          onStartStory={startStory}
          onStartSurvival={startSurvival}
          onFullRestart={doFullRestart}
          onContinueStory={makeContinue("story")}
          onContinueSurvival={makeContinue("survival")}
        />
        {showConfig && (
          <ConfigPanel
            panelAnim={panelAnim}
            narrativeSpeed={narrativeSpeed}
            fontFamily={fontFamily}
            fontSize={fontSize}
            paletteConfig={paletteConfig}
            musicVolume={musicVolume}
            musicMuted={musicMuted}
            musicPauseOnFocusLost={musicPauseOnFocusLost}
            onClose={() => setShowConfig(false)}
            onRestart={doRestart}
            onChangeFontFamily={setFontFamily}
            onChangeFontSize={setFontSize}
            onChangePanelAnim={onChangePanelAnim}
            onChangeNarrativeSpeed={setNarrativeSpeed}
            onChangePalettePreset={setPalettePreset}
            onChangePaletteCustom={setPaletteCustom}
            onChangeMusicVolume={setMusicVolume}
            onChangeMusicMuted={setMusicMuted}
            onChangeMusicPauseOnFocusLost={setMusicPauseOnFocusLost}
          />
        )}
        {showCredits && <CreditsPanel />}
        {showAbout && <AboutPanel />}
      </div>
    );
  }

  // Game screen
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
      }}
    >
      <GlobalStyles />

      <div style={{ position: "relative", zIndex: 1010, flexShrink: 0 }}>
        <HeaderBar
          state={s}
          canBuy={canBuy}
          showConfig={showConfig}
          onOpenDeck={() => setPileView("deck")}
          onToggleConfig={() => setShowConfig(!showConfig)}
          onOpenMenu={() => setShowMenu(!showMenu)}
        />
      </div>

      {showConfig && (
        <ConfigPanel
          panelAnim={panelAnim}
          narrativeSpeed={narrativeSpeed}
          fontFamily={fontFamily}
          fontSize={fontSize}
          paletteConfig={paletteConfig}
          musicVolume={musicVolume}
          musicMuted={musicMuted}
          musicPauseOnFocusLost={musicPauseOnFocusLost}
          onClose={() => setShowConfig(false)}
          onRestart={doRestart}
          onChangeFontFamily={setFontFamily}
          onChangeFontSize={setFontSize}
          onChangePanelAnim={onChangePanelAnim}
          onChangeNarrativeSpeed={setNarrativeSpeed}
          onChangePalettePreset={setPalettePreset}
          onChangePaletteCustom={setPaletteCustom}
          onChangeMusicVolume={setMusicVolume}
          onChangeMusicMuted={setMusicMuted}
          onChangeMusicPauseOnFocusLost={setMusicPauseOnFocusLost}
        />
      )}

      {showMenu && (
        <MainMenu
          standalone={false}
          onStartStory={startStory}
          onStartSurvival={startSurvival}
          onFullRestart={doFullRestart}
          onContinueStory={makeContinue("story")}
          onContinueSurvival={makeContinue("survival")}
        />
      )}

      <CreditsPanel />
      <AboutPanel />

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
                key={resetVersion}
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
              onOpenMarket={() => setShowMarket(true)}
              onDock={actions.doDock}
              onFaction={actions.doFaction}
            />
          </div>

          <LoggedRow logged={s.logged} />

          <HandArea
            state={s}
            cardAnim={cardAnim}
            newCardIds={newCardIds}
            discardingCardId={discardingCardId}
            dispatchId={dispatchId}
            tutHighlight={tutHighlight}
            zoneColors={zoneColors}
            onSelect={actions.doSel}
            onLog={actions.doLog}
            onEnd={actions.doEnd}
            onOpenDraw={() => setPileView("draw")}
            onOpenDiscard={() => setPileView("discard")}
          />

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

          {showMarket && (
            <MarketOverlay
              state={s}
              zoneColors={zoneColors}
              onBuy={(id) => { actions.doBuy(id); }}
              onClose={() => setShowMarket(false)}
            />
          )}

          <DispatchConfirm
            pending={s.pendingDispatch[0] ?? null}
            state={s}
            onAccept={actions.doDispatchAccept}
            onDecline={actions.doDispatchDecline}
          />

          {showPromotion && (
            <PromotionScreen
              onContinue={() => applyState((st) => ({ ...st, cycleCapLifted: true }))}
            />
          )}

          {s.phase === "sync" && !showPromotion && (
            <SyncScreen
              state={s}
              onResolve={actions.doResolveSync}
              onTakeShopItem={actions.doTakeSyncShopItem}
              onRefundShopItem={actions.doRefundSyncShopItem}
            />
          )}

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
