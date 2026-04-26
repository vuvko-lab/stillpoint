/**
 * Composition hook that owns every callback the UI fires into the game
 * reducer, plus the two effects that drive timed state transitions:
 *
 *   - Draw-phase auto-deal (150ms settle → drawPhase → 600ms deal anim).
 *   - Global Escape shortcut that clears selection, any pending optional
 *     dispatch, and any open pile overlay.
 *
 * Callbacks honour the active narrative and tutorial-highlight locks
 * from the UI store so policy lives in one place instead of being
 * duplicated at every callsite. The page just consumes the returned
 * bag of handlers.
 */

import { useCallback, useEffect } from "react";
import {
  advanceActiveJob,
  buyCard,
  drawPhase,
  endCycle,
  logPhase,
  placeCard,
  resolveSyncAndAdvance,
  takeSyncShopItem,
  refundSyncShopItem,
  pickSyncReward,
} from "../lib/game-logic";
import { INFLUENCE_CAP } from "../lib/game-config";
import type { Card, GameState } from "../lib/types";
import { emitResourceFlies } from "../lib/flyResources";
import { flyCard, rectFromTestId } from "../lib/flyCard";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";

type FactionKey = "corp" | "local" | "explorer";
type InfluenceField = "corpInf" | "localInf" | "explorerInf";

export interface GameActions {
  doSel: (c: Card) => void;
  doPlace: (zoneId: string, slotIdx: number) => void;
  doLog: () => void;
  doEnd: () => void;
  doResolveSync: () => void;
  doTakeSyncShopItem: (itemId: string, targetCardId?: string) => void;
  doRefundSyncShopItem: (itemId: string) => void;
  doPickSyncReward: (rewardId: string) => void;
  doBuy: (id: string) => void;
  doDock: () => void;
  doFaction: (f: FactionKey) => void;
  doDispatchAccept: (optIdx?: number) => void;
  doDispatchDecline: () => void;
}

export function useGameActions(): GameActions {
  const setS = useGameStore((x) => x.apply);
  const phase = useGameStore((x) => x.state.phase);
  const cycle = useGameStore((x) => x.state.cycle);

  const cardAnim = useUIStore((x) => x.cardAnim);
  const setCardAnim = useUIStore((x) => x.setCardAnim);
  const setNewCardIds = useUIStore((x) => x.setNewCardIds);
  const setDiscardingCardId = useUIStore((x) => x.setDiscardingCardId);
  const dispatchId = useUIStore((x) => x.dispatchId);
  const setDispatchId = useUIStore((x) => x.setDispatchId);
  const narrative = useUIStore((x) => x.narrative);
  const tutHighlight = useUIStore((x) => x.tutHighlight);
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);
  const setPileView = useUIStore((x) => x.setPileView);
  const setShowMarket = useUIStore((x) => x.setShowMarket);

  // Spending phase: open market overlay automatically after log resolves.
  useEffect(() => {
    if (phase !== "spending" || cycle === 0) return;
    setShowMarket(true);
  }, [phase, cycle, setShowMarket]);

  // Draw phase: deal cards on a short delay, then flash the deal animation.
  useEffect(() => {
    if (phase !== "draw") return;
    const t = setTimeout(() => {
      const drawRect = rectFromTestId("pile-draw");
      const discardRect = rectFromTestId("pile-discard");
      const prev = useGameStore.getState().state;
      setS((p) => drawPhase(p));
      const next = useGameStore.getState().state;

      // Reshuffle flight: any prev.discard card now in next.deck → discard→draw
      const nextDeckIds = new Set(next.deck.map((c) => c.id));
      const reshuffled = prev.discard.some((c) => nextDeckIds.has(c.id));
      if (reshuffled && discardRect && drawRect) {
        flyCard(discardRect, drawRect, { duration: 0.55 });
      }

      // Draw flights: pile-draw → each new hand card position (after layout).
      const prevHandIds = new Set(prev.hand.map((c) => c.id));
      const newCards = next.hand.filter((c) => !prevHandIds.has(c.id));
      requestAnimationFrame(() => {
        newCards.forEach((c, i) => {
          const cardRect = rectFromTestId(`card-${c.id}`);
          if (drawRect && cardRect) flyCard(drawRect, cardRect, { delay: i * 70 });
        });
      });

      setCardAnim("deal");
      setTimeout(() => setCardAnim(""), 600);
    }, 150);
    return () => clearTimeout(t);
  }, [phase, cycle, setS, setCardAnim]);

  // Escape: unselect + cancel optional dispatch + close pile overlay.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setS((p) => ({ ...p, sel: null, pendingDispatch: [] }));
      setPileView(null);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [setS, setPileView]);

  const doSel = useCallback(
    (c: Card) => {
      if (narrative) return;
      if (tutHighlight && tutHighlight.cardId && c.id !== tutHighlight.cardId)
        return;
      setS((p) =>
        p.phase !== "dispatch" || p.pendingDispatch.length > 0 || dispatchId
          ? p
          : p.sel?.id === c.id
            ? { ...p, sel: null }
            : { ...p, sel: c },
      );
    },
    [dispatchId, narrative, tutHighlight, setS],
  );

  const doPlace = useCallback(
    (zoneId: string, slotIdx: number) => {
      if (narrative) return;
      // Tutorial gating: accept the click only if the target matches the
      // active highlight. Two flavors:
      //   1) zoneId+slotIdx pair on the highlight (legacy single-slot)
      //   2) slotTargetId list on the highlight (multi-slot)
      // When neither is set, the highlight is informational and we let
      // the click through unrestricted.
      if (tutHighlight) {
        const slotKey = `slot-${zoneId}-${slotIdx}`;
        const slotIds = tutHighlight.slotTargetId
          ? Array.isArray(tutHighlight.slotTargetId)
            ? tutHighlight.slotTargetId
            : [tutHighlight.slotTargetId]
          : null;
        const slotConstraint =
          tutHighlight.zoneId !== undefined && tutHighlight.slotIdx !== undefined;
        if (slotIds) {
          if (!slotIds.includes(slotKey)) return;
        } else if (slotConstraint) {
          if (zoneId !== tutHighlight.zoneId || slotIdx !== tutHighlight.slotIdx)
            return;
        }
      }

      // Capture source position at click time (before any timeout)
      const slotEl = document.querySelector(
        `[data-testid="slot-${zoneId}-${slotIdx}"]`,
      );
      const sourceRect = slotEl?.getBoundingClientRect() ?? null;

      setS((prev) => {
        if (!prev.sel || prev.pendingDispatch.length > 0) return prev;
        const cardId = prev.sel.id;
        const cardRect = rectFromTestId(`card-${cardId}`);
        if (cardRect && sourceRect) {
          flyCard(cardRect, sourceRect, { duration: 0.3 });
        }
        setDispatchId(cardId);
        setTimeout(() => {
          const prevState = useGameStore.getState().state;
          setS((p2) =>
            p2.hand.find((c) => c.id === cardId)
              ? placeCard(p2, cardId, zoneId, slotIdx)
              : p2,
          );
          const nextState = useGameStore.getState().state;
          if (sourceRect && prevState !== nextState) {
            emitResourceFlies(prevState, nextState, sourceRect);
          }
          setDispatchId(null);
          // Clear unconditionally: the tut-dispatch arm-timer (400ms) can race
          // past this 300ms timer, leaving a stale closure where tutHighlight
          // reads null even though it was just set.
          setTutHighlight(null);
        }, 300);
        return { ...prev, sel: null };
      });
    },
    [narrative, tutHighlight, setS, setDispatchId, setTutHighlight],
  );

  const doLog = useCallback(() => {
    if (cardAnim || narrative) return;
    // Tutorial gating: a highlight that explicitly targets log-btn means
    // "click this" — don't reject the click. Other targets still block.
    if (tutHighlight && tutHighlight.targetId !== "log-btn") return;
    const sourceRect =
      document.querySelector('[data-testid="log-btn"]')?.getBoundingClientRect() ??
      null;
    setCardAnim("log");
    setTimeout(() => {
      const prevState = useGameStore.getState().state;
      setS((p) => logPhase(p));
      const nextState = useGameStore.getState().state;
      if (sourceRect) emitResourceFlies(prevState, nextState, sourceRect);
      setCardAnim("");
    }, 450);
  }, [cardAnim, narrative, tutHighlight, setS, setCardAnim]);

  const doEnd = useCallback(() => {
    if (!narrative && phase !== "sync") setS((p) => endCycle(p));
  }, [narrative, phase, setS]);

  const doResolveSync = useCallback(
    () => { if (!narrative) setS((p) => resolveSyncAndAdvance(p)); },
    [narrative, setS],
  );

  const doTakeSyncShopItem = useCallback(
    (itemId: string, targetCardId?: string) => { setS((p) => takeSyncShopItem(p, itemId, targetCardId)); },
    [setS],
  );

  const doRefundSyncShopItem = useCallback(
    (itemId: string) => { setS((p) => refundSyncShopItem(p, itemId)); },
    [setS],
  );

  const doPickSyncReward = useCallback(
    (rewardId: string) => { setS((p) => pickSyncReward(p, rewardId)); },
    [setS],
  );

  const doBuy = useCallback(
    (id: string) => {
      const fromRect = rectFromTestId(`market-card-${id}`);
      const toRect = rectFromTestId("pile-discard");
      const prev = useGameStore.getState().state;
      setS((p) => buyCard(p, id));
      const next = useGameStore.getState().state;
      if (next.discard.length > prev.discard.length && fromRect && toRect) {
        flyCard(fromRect, toRect, { duration: 0.5 });
      }
    },
    [setS],
  );

  const doDock = useCallback(
    () =>
      setS((p) => {
        if (p.req < 2 || p.activeJobs.length === 0) return p;
        const target = p.activeJobs[0];
        const bumped: GameState = {
          ...p,
          req: p.req - 2,
          log: [...p.log, `◆ 2R→+1 ${target.name}`],
        };
        return advanceActiveJob(bumped, target.id, 1);
      }),
    [setS],
  );

  const doFaction = useCallback(
    (f: FactionKey) =>
      setS((p) => {
        if (p.req < 3) return p;
        const k = (f + "Inf") as InfluenceField;
        return p[k] >= INFLUENCE_CAP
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
    (optIdx?: number) => {
      const prevState = useGameStore.getState().state;
      const pd = prevState.pendingDispatch[0];
      if (!pd) return;

      // Simulate the option's fn against prevState so we can detect which
      // card is leaving the hand (or arriving) BEFORE committing — otherwise
      // the card is already gone by the time we set the anim flag.
      const simulated: GameState =
        "options" in pd && optIdx !== undefined
          ? pd.options[optIdx].fn(prevState)
          : pd.card.dispatchFn(prevState);

      const prevHandIds = new Set(prevState.hand.map((c) => c.id));
      const simHandIds = new Set(simulated.hand.map((c) => c.id));
      const discardedId =
        prevState.hand.find((c) => !simHandIds.has(c.id))?.id ?? null;
      const newIds = simulated.hand
        .filter((c) => !prevHandIds.has(c.id))
        .map((c) => c.id);

      const apply = () => {
        setS((p) => {
          if (!p.pendingDispatch.length) return p;
          const pd0 = p.pendingDispatch[0];
          let t: GameState;
          if ("options" in pd0 && optIdx !== undefined) {
            t = pd0.options[optIdx].fn(p);
          } else {
            t = pd0.card.dispatchFn(p);
          }
          t.pendingDispatch = p.pendingDispatch.slice(1);
          t.log = [
            ...t.log,
            `✓ ${pd0.card.name} ${pd0.kind === "log" ? "log" : "dispatch"} activated`,
          ];
          return t;
        });
        if (newIds.length > 0) {
          setNewCardIds(newIds);
          setCardAnim("deal");
          setTimeout(() => {
            setNewCardIds([]);
            setCardAnim("");
          }, 600);
        }
      };

      if (discardedId) {
        // Set the anim flag while the card is still in hand, then commit
        // after the discard keyframe runs.
        setDiscardingCardId(discardedId);
        setTimeout(() => {
          setDiscardingCardId(null);
          apply();
        }, 350);
      } else {
        apply();
      }
    },
    [setS, setNewCardIds, setCardAnim, setDiscardingCardId],
  );

  const doDispatchDecline = useCallback(
    () =>
      setS((p) => ({
        ...p,
        pendingDispatch: p.pendingDispatch.slice(1),
        log: [
          ...p.log,
          `✗ ${p.pendingDispatch[0]?.card?.name || ""} dispatch declined`,
        ],
      })),
    [setS],
  );

  return {
    doSel,
    doPlace,
    doLog,
    doEnd,
    doResolveSync,
    doTakeSyncShopItem,
    doRefundSyncShopItem,
    doPickSyncReward,
    doBuy,
    doDock,
    doFaction,
    doDispatchAccept,
    doDispatchDecline,
  };
}
