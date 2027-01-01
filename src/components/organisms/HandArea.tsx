/**
 * Hand row: draw pile on the left, fanned peek cards in the centre, a
 * stack on the right with the Req accumulator, LOG or END button, and
 * the discard pile. Dispatch animation state (which card is flying off,
 * whether we're dealing/logging) is passed in so the parent can keep
 * the animation controller co-located with the game reducer.
 */

import type { CSSProperties } from "react";
import type { HexColor } from "../../lib/colors";
import { previewLogReq } from "../../lib/game-logic";
import type { GameState } from "../../lib/types";
import { usePalette } from "../../stores/settings-store";
import type { CardAnim, TutHighlight } from "../../stores/ui-store";
import { Tip } from "../atoms/Tip";
import { Diamond } from "../atoms/Diamond";
import { IconCardDraw, IconCardBurn } from "../atoms/icons";
import { CardPileBtn } from "../molecules/CardPileBtn";
import { CardComp, CARD_H, PEEK_HIDE } from "../molecules/CardComp";
import type { Card } from "../../lib/types";
import { fs } from "../../lib/fs";

interface HandAreaProps {
  state: GameState;
  cardAnim: CardAnim;
  newCardIds: string[];
  discardingCardId: string | null;
  dispatchId: string | null;
  tutHighlight: TutHighlight | null;
  zoneColors: Record<string, HexColor>;
  onSelect: (c: Card) => void;
  onLog: () => void;
  onEnd: () => void;
  onOpenDraw: () => void;
  onOpenDiscard: () => void;
}

export function HandArea({
  state: s,
  cardAnim,
  newCardIds,
  discardingCardId,
  dispatchId,
  tutHighlight,
  zoneColors,
  onSelect,
  onLog,
  onEnd,
  onOpenDraw,
  onOpenDiscard,
}: HandAreaProps) {
  const C = usePalette();
  const rootStyle: CSSProperties = {
    flexShrink: 0,
    overflow: "visible",
    position: "relative",
    // Raised above the tutorial dim, but never over the sync screen (800):
    // there the empty hand would swallow clicks on its footer buttons.
    zIndex: tutHighlight && s.phase !== "sync" ? 815 : 5,
  };

  const potentialLogReq = previewLogReq(s.hand, s);
  const noActions = s.used >= s.energy;

  const remaining = s.energy - s.used;

  return (
    <div style={rootStyle} data-tutorial-id="hand-zone">
      {s.phase === "dispatch" && (
        <>
          <div
            style={{
              display: "flex",
              gap: 6,
              justifyContent: "center",
              marginBottom: 4,
            }}
          >
            {Array.from({ length: s.energy }).map((_, i) => (
              <span
                key={i}
                style={{
                  fontSize: fs("sm"),
                  color: i < remaining ? C.ok1 : noActions ? C.err1 : C.dim,
                  transition: "color 0.2s",
                }}
              >
                {i < remaining ? "●" : "○"}
              </span>
            ))}
          </div>
          <div
            style={{
              fontSize: fs("sm"),
              fontWeight: 500,
              color: noActions ? C.warn1 : C.muted,
              marginBottom: 4,
              textAlign: "center",
            }}
          >
            {noActions
              ? "No energy left — LOG your cards"
              : s.sel
                ? `${s.sel.name} selected · click zone slot · ESC cancel`
                : "Click a card to dispatch"}
          </div>
        </>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          overflow: "visible",
        }}
      >
        <CardPileBtn
          count={s.deck.length}
          label="Draw"
          icon={<IconCardDraw color={C.ok1} size={`calc(var(--fs-base) * 2.418)`} />}
          onClick={onOpenDraw}
          pileId="draw"
          tip={`Draw pile: ${s.deck.length} cards. Click to view. Cards are drawn from here each cycle.`}
        />

        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            gap: 6,
            height: CARD_H - PEEK_HIDE + 20,
            overflow: "visible",
            position: "relative",
          }}
        >
          {s.hand.map((c, i) => {
            const isDispatching = dispatchId === c.id;
            const isDiscarding = discardingCardId === c.id;
            const isDealingNew = cardAnim === "deal" && newCardIds.length > 0 && newCardIds.includes(c.id);
            const isDealingAll = cardAnim === "deal" && newCardIds.length === 0;
            const anim: CardAnim = isDispatching
              ? "dispatch"
              : isDiscarding
                ? "discard"
                : isDealingNew || isDealingAll
                  ? "deal"
                  : cardAnim === "log"
                    ? "log"
                    : "";
            const delay = (isDealingNew || isDealingAll) ? i * 0.08 : 0;
            const isTutTarget =
              !!tutHighlight && tutHighlight.cardId === c.id;
            const isTutDimmed =
              !!tutHighlight && !!tutHighlight.cardId && !isTutTarget;
            return (
              <CardComp
                key={c.id + i}
                card={c}
                selected={s.sel?.id === c.id}
                onSelect={onSelect}
                disabled={
                  s.phase !== "dispatch" ||
                  !!cardAnim ||
                  !!dispatchId ||
                  isTutDimmed
                }
                zoneColors={zoneColors}
                peek
                anim={anim}
                animDelay={delay}
                tutGlow={isTutTarget}
              />
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            justifyContent: "flex-end",
          }}
        >
          {(s.phase === "dispatch" || s.phase === "spending") && (
            <Tip
              tip={
                s.phase === "dispatch"
                  ? `Req accumulated: ${s.req} from zone slots. Logging ${s.hand.length} cards would add +${potentialLogReq} Req.`
                  : `Req available to spend: ${s.req} on potential opportunities.`
              }
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: "6px 8px",
                  borderRadius: 8,
                  width: 72,
                  background: s.req > 0 ? C.info0 + "22" : C.bg1,
                  border: `1px solid ${s.req > 0 ? C.info0 + "55" : C.bd}`,
                }}
              >
                <Diamond value={s.req} size={26} />
                {s.phase === "dispatch" && potentialLogReq > 0 && (
                  <div
                    style={{
                      fontSize: fs("xs"),
                      color: C.muted,
                      whiteSpace: "nowrap",
                    }}
                  >
                    +{potentialLogReq} REQ
                  </div>
                )}
              </div>
            </Tip>
          )}

          {s.phase === "dispatch" && (
            <Tip
              tip={
                noActions
                  ? "No energy left! Log remaining cards to earn Req."
                  : "Log all remaining cards in hand. Their Log effects trigger and you earn Req."
              }
            >
              <button
                data-testid="log-btn"
                data-tutorial-id="log-btn"
                onClick={onLog}
                style={{
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontFamily: "inherit",
                  fontSize: fs("base"),
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  width: 72,
                  background: noActions ? C.pri + "28" : C.pri + "12",
                  border: `2px solid ${noActions ? C.pri : C.pri + "55"}`,
                  color: C.pri,
                  boxShadow: noActions ? `0 0 16px ${C.pri}44` : "none",
                  transition: "all 0.3s",
                }}
              >
                LOG
              </button>
            </Tip>
          )}
          {s.phase === "spending" && (
            <Tip tip="End this cycle. Discard placed and logged cards. Advance to next cycle.">
              <button
                data-testid="end-btn"
                data-tutorial-id="end-btn"
                onClick={onEnd}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontFamily: "inherit",
                  fontSize: fs("sm"),
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  width: 72,
                  background: C.ok0 + "20",
                  border: `2px solid ${C.ok1}`,
                  color: C.ok1,
                  transition: "all 0.3s",
                }}
              >
                END
              </button>
            </Tip>
          )}
          <CardPileBtn
            count={s.discard.length}
            label="Discard"
            icon={<IconCardBurn color={C.err1} size={`calc(var(--fs-base) * 2.418)`} />}
            onClick={onOpenDiscard}
            pileId="discard"
            tip={`Discard pile: ${s.discard.length} cards. Click to view. Reshuffled into draw pile when it empties.`}
          />
        </div>
      </div>
    </div>
  );
}
