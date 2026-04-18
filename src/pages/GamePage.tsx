/**
 * Top-level orchestrator for DS-4 STILLPOINT. Wires the Zustand stores
 * to the extracted organisms and owns the cross-cutting effects:
 * drawing the hand on phase change, scrolling the event log, the ESC
 * keybind, and firing narrative triggers once per game. Mutations into
 * the game reducer stay in `apply(fn)` form until Phase 2 step 6
 * extracts them into a composition hook.
 */

import { useCallback, useEffect, useRef } from "react";
import { C } from "../lib/colors";
import type { BasePalette, HexColor } from "../lib/colors";
import { NARRATIVES, ZONES } from "../lib/game-data";
import {
  buyCard,
  calcOH,
  drawPhase,
  endCycle,
  logPhase,
  placeCard,
} from "../lib/game-logic";
import type {
  Card,
  GameState,
  Narrative,
  NarrativeChoice,
  StateFn,
} from "../lib/types";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";
import { useSettingsStore } from "../stores/settings-store";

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

type FactionKey = "corp" | "local" | "explorer";
type InfluenceField = "corpInf" | "localInf" | "explorerInf";

const LIST_GROUPS: readonly (readonly string[])[] = [
  ["corp", "local", "explore"],
  ["market", "connect", "shop"],
  ["docks"],
];

export default function GamePage() {
  const s = useGameStore((x) => x.state);
  const setS = useGameStore((x) => x.apply);
  const resetGame = useGameStore((x) => x.reset);

  const pileView = useUIStore((x) => x.pileView);
  const setPileView = useUIStore((x) => x.setPileView);
  const cardAnim = useUIStore((x) => x.cardAnim);
  const setCardAnim = useUIStore((x) => x.setCardAnim);
  const dispatchId = useUIStore((x) => x.dispatchId);
  const setDispatchId = useUIStore((x) => x.setDispatchId);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const tutHighlight = useUIStore((x) => x.tutHighlight);
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);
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

  const seenNarrRef = useRef<Set<string>>(new Set());
  const logRef = useRef<HTMLDivElement | null>(null);

  const doRestart = useCallback(() => {
    resetGame();
    resetUI();
    seenNarrRef.current = new Set();
  }, [resetGame, resetUI]);

  const onZoneColorChange = useCallback(
    (zid: string, clr: HexColor) => setZoneColor(zid, clr),
    [setZoneColor],
  );

  useEffect(() => {
    if (s.phase === "draw") {
      const t = setTimeout(() => {
        setS((p) => drawPhase(p));
        setCardAnim("deal");
        setTimeout(() => setCardAnim(""), 600);
      }, 150);
      return () => clearTimeout(t);
    }
  }, [s.phase, s.cycle, setS, setCardAnim]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [s.log.length]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setS((p) => ({ ...p, sel: null, pendingDispatch: null }));
        setPileView(null);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [setS, setPileView]);

  useEffect(() => {
    if (narrative) return;
    for (const n of NARRATIVES) {
      if (!seenNarrRef.current.has(n.id) && n.trigger(s)) {
        setNarrative(n);
        seenNarrRef.current.add(n.id);
        break;
      }
    }
  }, [s, narrative, setNarrative]);

  const onNarrativeChoice = useCallback(
    (narr: Narrative, choice: NarrativeChoice, _idx: number) => {
      if (choice.effect) {
        const fn: StateFn = choice.effect;
        setS((p) => fn(p));
      }
      setNarrative(null);
      if (narr.id === "tut_dispatch") {
        setTimeout(
          () =>
            setTutHighlight({
              cardId: "voss",
              zoneId: "shop",
              slotIdx: 0,
              text:
                "Select Voss from your hand, then click the Workshop slot to dispatch him.",
            }),
          400,
        );
      }
    },
    [setS, setNarrative, setTutHighlight],
  );

  const doSel = useCallback(
    (c: Card) => {
      if (narrative) return;
      if (tutHighlight && tutHighlight.cardId && c.id !== tutHighlight.cardId)
        return;
      setS((p) =>
        p.phase !== "dispatch" || p.pendingDispatch || dispatchId
          ? p
          : p.sel?.id === c.id
            ? { ...p, sel: null }
            : { ...p, sel: c },
      );
    },
    [dispatchId, narrative, tutHighlight, setS],
  );

  const doPlace = useCallback(
    (z: string, i: number) => {
      if (narrative) return;
      if (tutHighlight && (z !== tutHighlight.zoneId || i !== tutHighlight.slotIdx))
        return;
      setS((prev) => {
        if (!prev.sel || prev.pendingDispatch) return prev;
        const cardId = prev.sel.id;
        setDispatchId(cardId);
        setTimeout(() => {
          setS((p2) =>
            p2.hand.find((c) => c.id === cardId)
              ? placeCard(p2, cardId, z, i)
              : p2,
          );
          setDispatchId(null);
          if (tutHighlight) setTutHighlight(null);
        }, 300);
        return { ...prev, sel: null };
      });
    },
    [narrative, tutHighlight, setS, setDispatchId, setTutHighlight],
  );

  const doLog = useCallback(() => {
    if (cardAnim || narrative || tutHighlight) return;
    setCardAnim("log");
    setTimeout(() => {
      setS((p) => logPhase(p));
      setCardAnim("");
    }, 450);
  }, [cardAnim, narrative, tutHighlight, setS, setCardAnim]);

  const doEnd = useCallback(() => {
    if (!narrative) setS((p) => endCycle(p));
  }, [narrative, setS]);

  const doBuy = useCallback(
    (id: string) => setS((p) => buyCard(p, id)),
    [setS],
  );

  const doDk = useCallback(
    () =>
      setS((p) =>
        p.req >= 2
          ? {
              ...p,
              req: p.req - 2,
              jobProgress: p.jobProgress + 1,
              log: [...p.log, "◆ 2R→+1 Progress"],
            }
          : p,
      ),
    [setS],
  );

  const doFac = useCallback(
    (f: FactionKey) =>
      setS((p) => {
        if (p.req < 3) return p;
        const k = (f + "Inf") as InfluenceField;
        return p[k] >= 5
          ? p
          : {
              ...p,
              req: p.req - 3,
              [k]: p[k] + 1,
              log: [...p.log, `◆ 3R→+1 ${f}`],
            };
      }),
    [setS],
  );

  const doDispatchAccept = useCallback(
    (optIdx?: number) =>
      setS((p) => {
        if (!p.pendingDispatch) return p;
        const pd = p.pendingDispatch;
        let t: GameState;
        if ("options" in pd && optIdx !== undefined) {
          t = pd.options[optIdx].fn(p);
        } else {
          t = pd.card.dispatchFn(p);
        }
        t.pendingDispatch = null;
        t.log = [...t.log, `✓ ${pd.card.name} dispatch activated`];
        return t;
      }),
    [setS],
  );

  const doDispatchDecline = useCallback(
    () =>
      setS((p) => ({
        ...p,
        pendingDispatch: null,
        log: [
          ...p.log,
          `✗ ${p.pendingDispatch?.card?.name || ""} dispatch declined`,
        ],
      })),
    [setS],
  );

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

  const onChangePalette = useCallback(
    (p: BasePalette) => setPalette(p),
    [setPalette],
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
          onChangePalette={onChangePalette}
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
                onPlace={doPlace}
                zoneColors={zoneColors}
                onColorChange={onZoneColorChange}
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
                          onPlace={doPlace}
                          zoneColor={zoneColors[zid]}
                          onColorChange={onZoneColorChange}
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
              onBuy={doBuy}
              onDock={doDk}
              onFaction={doFac}
            />
          </div>

          <LoggedRow logged={s.logged} />

          <HandArea
            state={s}
            cardAnim={cardAnim}
            dispatchId={dispatchId}
            tutHighlight={tutHighlight}
            zoneColors={zoneColors}
            onSelect={doSel}
            onLog={doLog}
            onEnd={doEnd}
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
            onAccept={doDispatchAccept}
            onDecline={doDispatchDecline}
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
