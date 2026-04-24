/**
 * Wraps the three read-only pile views (draw / discard / full deck) and
 * owns the `pileView` → `<PileOverlay>` switch. The full-deck list is
 * reconstructed here instead of in the orchestrator so the composition
 * logic lives next to the consumer.
 */

import type { HexColor } from "../../lib/colors";
import type { GameState } from "../../lib/types";
import { useUIStore } from "../../stores/ui-store";
import { PileOverlay } from "./PileOverlay";

interface PileOverlaysProps {
  state: GameState;
  zoneColors: Record<string, HexColor>;
}

export function PileOverlays({ state: s, zoneColors }: PileOverlaysProps) {
  const pileView = useUIStore((x) => x.pileView);
  const setPileView = useUIStore((x) => x.setPileView);
  const close = () => setPileView(null);

  if (pileView === "draw") {
    return (
      <PileOverlay
        title="Draw Pile"
        cards={s.deck}
        onClose={close}
        zoneColors={zoneColors}
      />
    );
  }
  if (pileView === "discard") {
    return (
      <PileOverlay
        title="Discard Pile"
        cards={s.discard}
        onClose={close}
        zoneColors={zoneColors}
      />
    );
  }
  if (pileView === "deck") {
    const cards = [
      ...s.crew,
      ...s.deck,
      ...s.hand.filter((c) => c.type === "OPP"),
      ...s.discard.filter((c) => c.type !== "CREW"),
      ...s.placed.map((p) => p.card).filter((c) => c.type === "OPP"),
      ...s.logged.filter((c) => c.type === "OPP"),
    ];
    return (
      <PileOverlay
        title="Full Deck"
        cards={cards}
        onClose={close}
        zoneColors={zoneColors}
      />
    );
  }
  return null;
}
