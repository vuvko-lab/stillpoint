/**
 * Top-level orchestrator for DS-4 STILLPOINT. Thin composition layer:
 * picks a screen (loading / menu / game), delegates to the connected
 * organisms for everything else. Store access lives in the extracted
 * hooks and wrappers — see [../hooks/useAppFlow.ts](../hooks/useAppFlow.ts),
 * [../hooks/useGameAutoSave.ts](../hooks/useGameAutoSave.ts),
 * [../components/organisms/ConfigPanelConnected.tsx](../components/organisms/ConfigPanelConnected.tsx),
 * [../components/organisms/BoardArea.tsx](../components/organisms/BoardArea.tsx),
 * and [../components/organisms/PileOverlays.tsx](../components/organisms/PileOverlays.tsx).
 */

import { lazy, Suspense } from "react";
import { calcOH } from "../lib/deck";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { useSettingsStore, usePalette } from "../stores/settings-store";
import { useGameActions } from "../hooks/useGameActions";
import { useNarrative } from "../hooks/useNarrative";
import { useMusic } from "../hooks/useMusic";
import { useAppFlow } from "../hooks/useAppFlow";
import { useGameAutoSave } from "../hooks/useGameAutoSave";

import { GlobalStyles } from "../components/atoms/GlobalStyles";
import { GameStatusLive } from "../components/atoms/GameStatusLive";
import { LoadingScreen } from "../components/organisms/LoadingScreen";
import { MainMenu } from "../components/organisms/MainMenu";
import { HeaderBar } from "../components/organisms/HeaderBar";
import { GameOverScreen } from "../components/organisms/GameOverScreen";

const ConfigPanelConnected = lazy(() =>
  import("../components/organisms/ConfigPanelConnected").then((m) => ({ default: m.ConfigPanelConnected })),
);
const CreditsPanel = lazy(() =>
  import("../components/organisms/CreditsPanel").then((m) => ({ default: m.CreditsPanel })),
);
const AboutPanel = lazy(() =>
  import("../components/organisms/AboutPanel").then((m) => ({ default: m.AboutPanel })),
);
import { BoardViewToggle } from "../components/molecules/BoardViewToggle";
import { BoardArea } from "../components/organisms/BoardArea";
import { LoggedRow } from "../components/molecules/LoggedRow";
import { HandArea } from "../components/organisms/HandArea";
import { PileOverlays } from "../components/organisms/PileOverlays";
import { DispatchConfirm } from "../components/organisms/DispatchConfirm";
import { MarketOverlay } from "../components/organisms/MarketOverlay";
import { SyncScreen } from "../components/organisms/SyncScreen";
import { PromotionScreen } from "../components/organisms/PromotionScreen";
import { NarrativePanel } from "../components/organisms/NarrativePanel";
import { TutorialBanner } from "../components/organisms/TutorialBanner";

export default function GamePage() {
  const s = useGameStore((x) => x.state);
  const applyState = useGameStore((x) => x.apply);
  const resetVersion = useGameStore((x) => x.resetVersion);

  const screen = useUIStore((x) => x.screen);
  const showMenu = useUIStore((x) => x.showMenu);
  const setShowMenu = useUIStore((x) => x.setShowMenu);
  const setPileView = useUIStore((x) => x.setPileView);
  const cardAnim = useUIStore((x) => x.cardAnim);
  const newCardIds = useUIStore((x) => x.newCardIds);
  const discardingCardId = useUIStore((x) => x.discardingCardId);
  const dispatchId = useUIStore((x) => x.dispatchId);
  const narrative = useUIStore((x) => x.narrative);
  const tutHighlight = useUIStore((x) => x.tutHighlight);
  const boardView = useUIStore((x) => x.boardView);
  const setBoardView = useUIStore((x) => x.setBoardView);
  const showConfig = useUIStore((x) => x.showConfig);
  const setShowConfig = useUIStore((x) => x.setShowConfig);
  const showMarket = useUIStore((x) => x.showMarket);
  const setShowMarket = useUIStore((x) => x.setShowMarket);
  const showCredits = useUIStore((x) => x.showCredits);
  const showAbout = useUIStore((x) => x.showAbout);

  const fontFamily = useSettingsStore((x) => x.fontFamily);
  const panelAnim = useSettingsStore((x) => x.panelAnim);
  const zoneColors = useSettingsStore((x) => x.zoneColors);
  const setZoneColor = useSettingsStore((x) => x.setZoneColor);

  useMusic(screen);
  const actions = useGameActions();
  const { onChoice: onNarrativeChoice } = useNarrative();
  const flow = useAppFlow();

  const C = usePalette();
  const overhead = calcOH(s);
  const canBuy = s.phase === "spending";
  const gameOver = s.strikes >= 3 || (!s.cycleCapLifted && s.cycle > 30);
  const showPromotion = s.phase === "sync" && s.cycle === 30 && !s.cycleCapLifted;

  useGameAutoSave(s, gameOver);

  if (screen === "loading") {
    return (
      <>
        <GlobalStyles />
        <LoadingScreen />
      </>
    );
  }

  if (screen === "menu") {
    return (
      <div style={{ height: "100vh", background: C.bg, color: C.pri5, display: "flex", fontFamily }}>
        <GlobalStyles />
        <MainMenu
          standalone
          onStartStory={flow.startStory}
          onStartSurvival={flow.startSurvival}
          onFullRestart={flow.doFullRestart}
          onContinueStory={flow.continueStory}
          onContinueSurvival={flow.continueSurvival}
        />
        <Suspense fallback={null}>
          {showConfig && <ConfigPanelConnected onRestart={flow.doRestart} />}
          {showCredits && <CreditsPanel />}
          {showAbout && <AboutPanel />}
        </Suspense>
      </div>
    );
  }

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
      <GameStatusLive />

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

      <Suspense fallback={null}>
        {showConfig && <ConfigPanelConnected onRestart={flow.doRestart} />}
        {showCredits && <CreditsPanel />}
        {showAbout && <AboutPanel />}
      </Suspense>
      {showMenu && (
        <MainMenu
          standalone={false}
          onStartStory={flow.startStory}
          onStartSurvival={flow.startSurvival}
          onFullRestart={flow.doFullRestart}
          onContinueStory={flow.continueStory}
          onContinueSurvival={flow.continueSurvival}
        />
      )}

      {gameOver ? (
        <GameOverScreen terminated={s.strikes >= 3} onRestart={flow.doRestart} />
      ) : (
        <>
          <BoardViewToggle value={boardView} onChange={setBoardView} />

          <BoardArea
            state={s}
            overhead={overhead}
            canBuy={canBuy}
            resetVersion={resetVersion}
            zoneColors={zoneColors}
            tutHighlight={tutHighlight}
            onPlace={actions.doPlace}
            onColorChange={setZoneColor}
            onOpenMarket={() => setShowMarket(true)}
            onDock={actions.doDock}
            onFaction={actions.doFaction}
          />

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

          <PileOverlays state={s} zoneColors={zoneColors} />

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

          <NarrativePanel narrative={narrative} onChoice={onNarrativeChoice} animStyle={panelAnim} />
          <TutorialBanner highlight={tutHighlight} sel={s.sel} />
        </>
      )}
    </div>
  );
}
