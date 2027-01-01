import { describe, expect, it } from "vitest";
import { ZONES } from "./game-data";
import {
  drawPhase,
  endCycle,
  initState,
  pickSyncReward,
  placeCard,
  resolveSyncAndAdvance,
  takeSyncShopItem,
} from "./game-logic";
import { SYNC_EVENT_POOL } from "./sync-events";
import type { GameState } from "./types";

/** Survival state parked on the last cycle of a block, ready to sync. */
const atBlockEnd = (over: Partial<GameState> = {}): GameState => ({
  ...initState("survival"),
  cycle: 5,
  phase: "spending",
  syncMaxEvents: 0, // no random events unless a test applies one itself
  ...over,
});

const applyEvent = (s: GameState, id: string): GameState => {
  const ev = SYNC_EVENT_POOL.find((e) => e.id === id);
  if (!ev) throw new Error(`no event ${id}`);
  return ev.apply(s).state;
};

const nextSync = (s: GameState): GameState =>
  endCycle({ ...s, cycle: 10, phase: "spending", syncMaxEvents: 0 });

describe("sync events last exactly one block", () => {
  it.each([
    ["lock_random_slot", "lockedSlots"],
    ["lock_zone", "lockedSlots"],
    ["zone_credit_gate", "zoneExtraCosts"],
    ["faction_scrap_gate", "zoneExtraCosts"],
    ["gate_removal", "freedSlotCosts"],
  ] as const)("%s is active in the next block and gone after it", (id, field) => {
    const during = resolveSyncAndAdvance(applyEvent(endCycle(atBlockEnd()), id));
    expect(Object.keys(during[field])).not.toHaveLength(0);
    expect(nextSync(during)[field]).toEqual({});
  });
});

describe("sync budget bonus", () => {
  it("earned during a block counts in that block's audit, then resets", () => {
    const corp = ZONES.find((z) => z.id === "corp");
    const sponsored = corp!.slots[2].fx(atBlockEnd());
    const audit = endCycle(sponsored);
    expect(audit.syncBudgetBonus).toBe(6);
    expect(resolveSyncAndAdvance(audit).syncBudgetBonus).toBe(0);
  });

  it("Tax Break pays out once, at the next audit", () => {
    const audit = { ...endCycle(atBlockEnd()), pendingSyncRewardOffers: ["budget_3"] };
    const picked = pickSyncReward(audit, "budget_3");
    expect(picked.syncBudgetBonus).toBe(0);
    const second = nextSync(resolveSyncAndAdvance(picked));
    expect(second.syncBudgetBonus).toBe(3);
    expect(nextSync(resolveSyncAndAdvance(second)).syncBudgetBonus).toBe(0);
  });
});

describe("Corporate Liaison reward", () => {
  it("adds Corp influence on Connections dispatches for one block", () => {
    const id = "lasting_corp_connect";
    const audit = { ...endCycle(atBlockEnd()), pendingSyncRewardOffers: [id] };
    const block = drawPhase(resolveSyncAndAdvance(pickSyncReward(audit, id)));
    expect(placeCard(block, "chen", "connect", 0).corpInf).toBe(block.corpInf + 1);
    expect(nextSync(block).activeSyncRewards).toEqual([]);
  });
});

describe("card upgrades reach the card in hand", () => {
  const upgraded = (itemId: string, cardId: string): GameState => {
    const audit = { ...endCycle(atBlockEnd()), tech: 2, explorerInf: 2, parts: 0 };
    return drawPhase(resolveSyncAndAdvance(takeSyncShopItem(audit, itemId, cardId)));
  };

  it("crew card with a plain dispatch", () => {
    const s = upgraded("shop_upgrade_tech", "voss");
    expect(placeCard(s, "voss", "market", 0).parts).toBe(s.parts + 2);
  });

  it("card with an optional dispatch, even before the choice is made", () => {
    const s = upgraded("shop_upgrade_tech", "chen");
    expect(placeCard(s, "chen", "market", 0).parts).toBe(s.parts + 1);
  });

  it("log side", () => {
    const s = upgraded("shop_upgrade_explorer_log", "voss");
    const voss = s.hand.find((c) => c.id === "voss")!;
    const before = s.activeJobs[0].progress;
    expect(voss.logFn(s).activeJobs[0].progress).toBe(before + 1);
  });

  it("deck card", () => {
    const s = upgraded("shop_upgrade_tech", "au1");
    const copies = [...s.collection, ...s.hand, ...s.deck].filter((c) => c.id === "au1");
    expect(copies).toHaveLength(2);
    for (const c of copies) expect(c.dispatchFn({ ...s, parts: 0 }).parts).toBe(1);
  });
});
