import { describe, expect, it } from "vitest";
import fc from "fast-check";

import { burnFromCollection, calcOH, drawN } from "./deck";
import { initState } from "./game-logic";
import type { Card, GameState } from "./types";

function cardCount(s: GameState): number {
  return s.hand.length + s.deck.length + s.discard.length;
}

describe("calcOH", () => {
  it("returns 0 for an empty collection", () => {
    const s = initState("story");
    const empty = { ...s, collection: [] };
    expect(calcOH(empty)).toBe(0);
  });

  it("sums requisition costs across the collection", () => {
    const s = initState("story");
    const sum = s.collection.reduce((t, c) => t + c.rc, 0);
    expect(calcOH(s)).toBe(sum);
  });

  it("invariant: total overhead equals sum of rc over all owned cards", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 10 }), { minLength: 0, maxLength: 50 }),
        (costs) => {
          const s = initState("story");
          const collection: Card[] = costs.map((rc, i) => ({
            ...s.collection[0],
            id: `fc_${i}`,
            rc,
          }));
          const total = calcOH({ ...s, collection });
          return total === costs.reduce((a, b) => a + b, 0);
        },
      ),
    );
  });
});

describe("drawN", () => {
  it("preserves the total card count across hand+deck+discard", () => {
    const s = initState("story");
    const before = cardCount(s);
    const after = drawN(s, 3);
    expect(cardCount(after)).toBe(before);
  });

  it("drawing zero cards is a no-op on pile sizes", () => {
    const s = initState("story");
    const after = drawN(s, 0);
    expect(after.hand.length).toBe(s.hand.length);
    expect(after.deck.length).toBe(s.deck.length);
    expect(after.discard.length).toBe(s.discard.length);
  });

  it("invariant: drawN never loses or duplicates a card id", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 20 }), (n) => {
        const s = initState("story");
        const before = new Set([
          ...s.hand.map((c) => c.id),
          ...s.deck.map((c) => c.id),
          ...s.discard.map((c) => c.id),
        ]);
        const after = drawN(s, n);
        const ids = [
          ...after.hand.map((c) => c.id),
          ...after.deck.map((c) => c.id),
          ...after.discard.map((c) => c.id),
        ];
        const unique = new Set(ids);
        return unique.size === ids.length && unique.size === before.size;
      }),
      { numRuns: 50 },
    );
  });
});

describe("burnFromCollection", () => {
  it("removes the named card from collection and all piles", () => {
    const s = initState("story");
    const target = s.collection[0];
    const burned = burnFromCollection(s, target.id);
    for (const pile of ["collection", "hand", "deck", "discard"] as const) {
      expect(burned[pile].find((c) => c.id === target.id)).toBeUndefined();
    }
  });

  it("burning an id that does not exist returns an equivalent state", () => {
    const s = initState("story");
    const burned = burnFromCollection(s, "nonexistent_id_xxx");
    expect(burned.collection.length).toBe(s.collection.length);
    expect(burned.hand.length).toBe(s.hand.length);
    expect(burned.deck.length).toBe(s.deck.length);
    expect(burned.discard.length).toBe(s.discard.length);
  });
});

describe("initState", () => {
  it("story mode starts at cycle 0, tutorial phase, tutStep 0", () => {
    const s = initState("story");
    expect(s.cycle).toBe(0);
    expect(s.phase).toBe("tutorial");
    expect(s.tutStep).toBe(0);
  });

  it("survival mode starts at cycle 1, draw phase, tutStep 99", () => {
    const s = initState("survival");
    expect(s.cycle).toBe(1);
    expect(s.phase).toBe("draw");
    expect(s.tutStep).toBe(99);
  });

  it("invariant: collection = crew + deck cards by id (story start)", () => {
    const s = initState("story");
    const crewIds = new Set(s.crew.map((c) => c.id));
    const deckIds = new Set(s.deck.map((c) => c.id));
    const collectionIds = new Set(s.collection.map((c) => c.id));
    for (const id of crewIds) expect(collectionIds.has(id)).toBe(true);
    for (const id of deckIds) expect(collectionIds.has(id)).toBe(true);
  });
});
