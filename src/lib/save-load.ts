/**
 * Save / load game state via localStorage.
 *
 * Cards and jobs carry non-serializable functions (dispatchFn, logFn, etc.).
 * Strategy: persist only card IDs + a baseId that maps back to the template.
 * On load, clone the template and replace the id with the saved instance id.
 *
 * Every load path runs through [./types.ts](./types.ts) Zod schemas +
 * the local `SavedStateSchema` below. `JSON.parse` output is validated
 * before any field is read — no `as any`, no blind structural trust.
 */

import { z } from "zod";
import {
  CREW, OPP, MKT,
  CREDIT_CARD_DEF, SUPPLY_REQ_DEF, newSupplyReq,
  createFactionSupportCard,
  createInterestingVisitorCard,
  createUnintendedConsequencesCard,
} from "./game-data";
import { SYNC_SHOP } from "./sync-shop";
import { JOBS, SRV_JOB_POOL } from "./jobs";
import {
  AppliedSyncEventSchema,
  GameModeSchema,
  GamePhaseSchema,
  type Card,
  type GameMode,
  type GameState,
  type Job,
  type ActiveJob,
} from "./types";

// ── Constants ──────────────────────────────────────────────────────────────

export const SAVE_KEY: Record<GameMode, string> = {
  story: "stillpoint_save_story",
  survival: "stillpoint_save_survival",
};

const SAVE_VERSION = 2;

// ── Schemas ────────────────────────────────────────────────────────────────

const SavedCardSchema = z.object({
  id: z.string(),
  baseId: z.string(),
});
const SavedPlacedSchema = z.object({
  cardId: z.string(),
  cardBaseId: z.string(),
  zoneId: z.string(),
  slot: z.string(),
});
const SavedJobSchema = z.object({
  id: z.string(),
  progress: z.number().optional(),
});
const ZoneExtraCostSchema = z.object({
  creditCost: z.number().optional(),
  scrapCost: z.number().optional(),
  label: z.string(),
});

/** The on-disk shape. Output of `JSON.parse(localStorage[...])` flows through this. */
const SavedStateSchema = z.object({
  version: z.number(),
  savedAt: z.number(),
  mode: GameModeSchema,
  cycle: z.number(),
  phase: GamePhaseSchema,
  tutStep: z.number(),
  scrap: z.number(),
  parts: z.number(),
  tech: z.number(),
  credits: z.number(),
  req: z.number(),
  corpInf: z.number(),
  localInf: z.number(),
  explorerInf: z.number(),
  handSize: z.number(),
  energy: z.number(),
  energyMax: z.number(),
  used: z.number(),
  activeJobsMax: z.number(),
  jobsCompletedThisBlock: z.number(),
  syncJobTarget: z.number(),
  strikes: z.number(),
  reserveBought: z.number(),
  reserveMax: z.number(),
  drawnThisCycle: z.number(),
  syncNumber: z.number(),
  syncBudgetBase: z.number(),
  syncMaxEvents: z.number(),
  syncBudgetBonus: z.number(),
  syncShopPurchases: z.record(z.string(), z.number()),
  cardUpgrades: z.record(z.string(), z.array(z.string())),
  boardUpgradeIds: z.array(z.string()),
  survivalJobBudgetBase: z.number(),
  deckBudget: z.number(),
  cycleCapLifted: z.boolean().optional(),
  pendingSyncRewardOffers: z.array(z.string()).optional(),
  pendingSyncRewardBonus: z.number().optional(),
  syncRewardsPicked: z.array(z.string()).optional(),
  activeSyncRewards: z.array(z.string()).optional(),
  lastBlockUnfinishedJobs: z.array(SavedJobSchema).optional(),
  usedSlots: z.record(z.string(), z.string()),
  lockedSlots: z.record(z.string(), z.string()),
  zoneExtraCosts: z.record(z.string(), ZoneExtraCostSchema),
  freedSlotCosts: z.record(z.string(), z.literal(true)),
  appliedSyncEvents: z.array(AppliedSyncEventSchema),
  log: z.array(z.string()),
  collection: z.array(SavedCardSchema),
  crew: z.array(SavedCardSchema),
  deck: z.array(SavedCardSchema),
  hand: z.array(SavedCardSchema),
  discard: z.array(SavedCardSchema),
  placed: z.array(SavedPlacedSchema),
  logged: z.array(SavedCardSchema),
  market: z.array(SavedCardSchema),
  marketDeck: z.array(SavedCardSchema),
  activeJobs: z.array(SavedJobSchema),
  jobsDeck: z.array(SavedJobSchema),
  jobsDiscard: z.array(SavedJobSchema),
});

/**
 * Pre-migration (v1) had `actions`/`actionsMax` instead of `energy`/`energyMax`.
 * Keep the envelope loose so we can detect and rewrite that shape before
 * strict validation runs.
 */
const PreMigrationSchema = z
  .object({
    version: z.number(),
    energy: z.number().optional(),
    energyMax: z.number().optional(),
    actions: z.number().optional(),
    actionsMax: z.number().optional(),
  })
  .passthrough();

type SavedCard = z.infer<typeof SavedCardSchema>;
type SavedJob = z.infer<typeof SavedJobSchema>;
type SavedState = z.infer<typeof SavedStateSchema>;

// ── Template registries ────────────────────────────────────────────────────

function buildCardRegistry(): Map<string, Card> {
  const reg = new Map<string, Card>();
  for (const c of [...CREW, ...OPP, ...MKT]) reg.set(c.id, c);
  reg.set(CREDIT_CARD_DEF.id, CREDIT_CARD_DEF);
  reg.set(SUPPLY_REQ_DEF.id, SUPPLY_REQ_DEF);
  for (const f of ["corp", "local", "explorer"] as const) {
    reg.set(`faction_support_${f}`, createFactionSupportCard(f));
    reg.set(`unintended_consequences_${f}`, createUnintendedConsequencesCard(f));
  }
  reg.set("interesting_visitor", createInterestingVisitorCard());
  return reg;
}

function buildJobRegistry(): Map<string, Job> {
  const reg = new Map<string, Job>();
  for (const j of [...JOBS, ...SRV_JOB_POOL]) reg.set(j.id, j);
  return reg;
}

// ── ID helpers ─────────────────────────────────────────────────────────────

function getBaseCardId(id: string): string {
  if (/^res\d+$/.test(id)) return "supply_req";
  // Strip trailing _<timestamp> (13 digits = Date.now())
  return id.replace(/_\d{10,}$/, "");
}

function serializeCard(c: Card): SavedCard {
  return { id: c.id, baseId: getBaseCardId(c.id) };
}

function deserializeCard(sc: SavedCard, reg: Map<string, Card>): Card | null {
  // Cards whose effects close over their own id (Supply Req. burnSelf)
  // must be rebuilt via factory so the closure binds to the saved id.
  if (sc.baseId === "supply_req") return newSupplyReq(sc.id);
  const template = reg.get(sc.baseId);
  if (!template) return null;
  return { ...template, id: sc.id };
}

function serializeJob(j: Job, progress?: number): SavedJob {
  return progress !== undefined ? { id: j.id, progress } : { id: j.id };
}

function deserializeJob(sj: SavedJob, reg: Map<string, Job>): Job | ActiveJob | null {
  const template = reg.get(sj.id);
  if (!template) return null;
  if (sj.progress !== undefined) return { ...template, progress: sj.progress };
  return { ...template };
}

// ── Upgrade reconstruction ─────────────────────────────────────────────────

function reapplyUpgrades(s: GameState): GameState {
  let t = s;
  for (const [cardId, upgradeIds] of Object.entries(s.cardUpgrades)) {
    for (const upgradeId of upgradeIds) {
      const ci = t.collection.findIndex((c) => c.id === cardId);
      if (ci === -1) continue;
      const item = SYNC_SHOP.find((i) => i.id === upgradeId);
      if (!item?.applyToCard) continue;
      const patched = item.applyToCard(t.collection[ci]);
      t = { ...t, collection: t.collection.map((c, i) => (i === ci ? patched : c)) };
    }
  }
  return t;
}

// ── Public API ─────────────────────────────────────────────────────────────

export function saveGame(state: GameState): void {
  const mode = state.mode;
  const cardReg = buildCardRegistry(); // only for verifying we can serialize (optional)
  void cardReg;

  const saved: SavedState = {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    mode,
    cycle: state.cycle,
    phase: state.phase,
    tutStep: state.tutStep,
    scrap: state.scrap, parts: state.parts, tech: state.tech,
    credits: state.credits, req: state.req,
    corpInf: state.corpInf, localInf: state.localInf, explorerInf: state.explorerInf,
    handSize: state.handSize, energy: state.energy, energyMax: state.energyMax,
    used: state.used,
    activeJobsMax: state.activeJobsMax,
    jobsCompletedThisBlock: state.jobsCompletedThisBlock,
    syncJobTarget: state.syncJobTarget,
    strikes: state.strikes,
    reserveBought: state.reserveBought, reserveMax: state.reserveMax,
    drawnThisCycle: state.drawnThisCycle,
    syncNumber: state.syncNumber, syncBudgetBase: state.syncBudgetBase,
    syncMaxEvents: state.syncMaxEvents,
    syncBudgetBonus: state.syncBudgetBonus,
    syncShopPurchases: state.syncShopPurchases,
    cardUpgrades: state.cardUpgrades,
    boardUpgradeIds: state.boardUpgradeIds,
    survivalJobBudgetBase: state.survivalJobBudgetBase, deckBudget: state.deckBudget, cycleCapLifted: state.cycleCapLifted,
    pendingSyncRewardOffers: state.pendingSyncRewardOffers,
    pendingSyncRewardBonus: state.pendingSyncRewardBonus,
    syncRewardsPicked: state.syncRewardsPicked,
    activeSyncRewards: state.activeSyncRewards,
    usedSlots: state.usedSlots,
    lockedSlots: state.lockedSlots,
    zoneExtraCosts: state.zoneExtraCosts,
    freedSlotCosts: state.freedSlotCosts,
    appliedSyncEvents: state.appliedSyncEvents,
    log: state.log,
    collection: state.collection.map(serializeCard),
    crew: state.crew.map(serializeCard),
    deck: state.deck.map(serializeCard),
    hand: state.hand.map(serializeCard),
    discard: state.discard.map(serializeCard),
    placed: state.placed.map((p) => ({
      cardId: p.card.id, cardBaseId: getBaseCardId(p.card.id),
      zoneId: p.zoneId, slot: p.slot,
    })),
    logged: state.logged.map(serializeCard),
    market: state.market.map(serializeCard),
    marketDeck: state.marketDeck.map(serializeCard),
    activeJobs: state.activeJobs.map((j) => serializeJob(j, j.progress)),
    lastBlockUnfinishedJobs: state.lastBlockUnfinishedJobs.map((j) =>
      serializeJob(j, j.progress),
    ),
    jobsDeck: state.jobsDeck.map((j) => serializeJob(j)),
    jobsDiscard: state.jobsDiscard.map((j) => serializeJob(j)),
  };

  try {
    localStorage.setItem(SAVE_KEY[mode], JSON.stringify(saved));
  } catch {
    // localStorage full or unavailable — fail silently
  }
}

export function loadGame(mode: GameMode): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY[mode]);
  if (!raw) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  const pre = PreMigrationSchema.safeParse(parsed);
  if (!pre.success) return null;
  if (pre.data.version !== SAVE_VERSION) return null;

  // v1 → v2: `actions`/`actionsMax` became `energy`/`energyMax`.
  const migrated: Record<string, unknown> = { ...pre.data };
  if (migrated.energy === undefined && typeof migrated.actions === "number") {
    migrated.energy = migrated.actions;
    migrated.energyMax = migrated.actionsMax;
  }

  const validated = SavedStateSchema.safeParse(migrated);
  if (!validated.success) return null;
  const saved: SavedState = validated.data;

  const cardReg = buildCardRegistry();
  const jobReg = buildJobRegistry();

  const dc = (sc: SavedCard) => deserializeCard(sc, cardReg);
  const dj = (sj: SavedJob) => deserializeJob(sj, jobReg);

  const filterCards = (arr: SavedCard[]) =>
    arr.map(dc).filter((c): c is Card => c !== null);
  const filterJobs = (arr: SavedJob[]) =>
    arr.map(dj).filter((j): j is Job => j !== null);
  const filterActiveJobs = (arr: SavedJob[]) =>
    arr.map(dj).filter((j): j is ActiveJob => j !== null && "progress" in j);

  const restored: GameState = {
    mode: saved.mode,
    cycle: saved.cycle,
    phase: saved.phase,
    tutStep: saved.tutStep,
    tutorialDeckTop: [],
    scrap: saved.scrap, parts: saved.parts, tech: saved.tech,
    credits: saved.credits, req: saved.req,
    corpInf: saved.corpInf, localInf: saved.localInf, explorerInf: saved.explorerInf,
    handSize: saved.handSize, energy: saved.energy, energyMax: saved.energyMax,
    used: saved.used,
    activeJobsMax: saved.activeJobsMax,
    jobsCompletedThisBlock: saved.jobsCompletedThisBlock,
    syncJobTarget: saved.syncJobTarget,
    strikes: saved.strikes,
    reserveBought: saved.reserveBought, reserveMax: saved.reserveMax,
    drawnThisCycle: saved.drawnThisCycle,
    syncNumber: saved.syncNumber, syncBudgetBase: saved.syncBudgetBase,
    syncMaxEvents: saved.syncMaxEvents,
    syncBudgetBonus: saved.syncBudgetBonus,
    syncShopPurchases: saved.syncShopPurchases,
    cardUpgrades: saved.cardUpgrades,
    boardUpgradeIds: saved.boardUpgradeIds,
    survivalJobBudgetBase: saved.survivalJobBudgetBase, deckBudget: saved.deckBudget,
    cycleCapLifted: saved.cycleCapLifted ?? false,
    pendingSyncRewardOffers: saved.pendingSyncRewardOffers ?? [],
    pendingSyncRewardBonus: saved.pendingSyncRewardBonus ?? 0,
    syncRewardsPicked: saved.syncRewardsPicked ?? [],
    activeSyncRewards: saved.activeSyncRewards ?? [],
    usedSlots: saved.usedSlots,
    lockedSlots: saved.lockedSlots,
    zoneExtraCosts: saved.zoneExtraCosts,
    freedSlotCosts: saved.freedSlotCosts,
    appliedSyncEvents: saved.appliedSyncEvents,
    log: saved.log,
    collection: filterCards(saved.collection),
    crew: filterCards(saved.crew),
    deck: filterCards(saved.deck),
    hand: filterCards(saved.hand),
    discard: filterCards(saved.discard),
    placed: saved.placed
      .map((p) => {
        const card = dc({ id: p.cardId, baseId: p.cardBaseId });
        return card ? { card, zoneId: p.zoneId, slot: p.slot } : null;
      })
      .filter((p): p is NonNullable<typeof p> => p !== null),
    logged: filterCards(saved.logged),
    market: filterCards(saved.market),
    marketDeck: filterCards(saved.marketDeck),
    activeJobs: filterActiveJobs(saved.activeJobs),
    lastBlockUnfinishedJobs: saved.lastBlockUnfinishedJobs
      ? filterActiveJobs(saved.lastBlockUnfinishedJobs)
      : [],
    jobsDeck: filterJobs(saved.jobsDeck),
    jobsDiscard: filterJobs(saved.jobsDiscard),
    // Runtime-only — reset
    pendingDispatch: [],
    sel: null,
    syncDebug: null,
  };

  return reapplyUpgrades(restored);
}

export function hasSave(mode: GameMode): boolean {
  return !!localStorage.getItem(SAVE_KEY[mode]);
}

export function clearSave(mode: GameMode): void {
  localStorage.removeItem(SAVE_KEY[mode]);
}

const SaveInfoSchema = z.object({
  cycle: z.number(),
  savedAt: z.number(),
});

export function getSaveInfo(mode: GameMode): { cycle: number; savedAt: number } | null {
  const raw = localStorage.getItem(SAVE_KEY[mode]);
  if (!raw) return null;
  try {
    const parsed = SaveInfoSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
