/**
 * Save / load game state via localStorage.
 *
 * Cards and jobs carry non-serializable functions (dispatchFn, logFn, etc.).
 * Strategy: persist only card IDs + a baseId that maps back to the template.
 * On load, clone the template and replace the id with the saved instance id.
 */

import {
  CREW, OPP, MKT,
  CREDIT_CARD_DEF, SUPPLY_REQ_DEF,
  createFactionSupportCard,
  createInterestingVisitorCard,
  createUnintendedConsequencesCard,
} from "./game-data";
import { SYNC_SHOP } from "./sync-shop";
import { JOBS, SRV_JOB_POOL } from "./jobs";
import type { Card, GameState, Job, ActiveJob } from "./types";

// ── Constants ──────────────────────────────────────────────────────────────

export const SAVE_KEY: Record<"story" | "survival", string> = {
  story: "stillpoint_save_story",
  survival: "stillpoint_save_survival",
};

const SAVE_VERSION = 2;

// ── Internal types ─────────────────────────────────────────────────────────

interface SavedCard { id: string; baseId: string }
interface SavedPlaced { cardId: string; cardBaseId: string; zoneId: string; slot: string }
interface SavedJob { id: string; progress?: number }

interface SavedState {
  version: number;
  savedAt: number;
  mode: GameState["mode"];
  cycle: number;
  phase: GameState["phase"];
  tutStep: number;
  scrap: number; parts: number; tech: number; credits: number; req: number;
  corpInf: number; localInf: number; explorerInf: number;
  handSize: number; energy: number; energyMax: number; used: number;
  activeJobsMax: number; jobsCompletedThisBlock: number; syncJobTarget: number;
  strikes: number; reserveBought: number; reserveMax: number;
  drawnThisCycle: number; syncNumber: number; syncBudgetBase: number;
  syncMaxEvents: number;
  syncBudgetBonus: number;
  syncShopPurchases: Record<string, number>;
  cardUpgrades: Record<string, string[]>;
  boardUpgradeIds: string[];
  survivalJobBudgetBase: number; deckBudget: number; cycleCapLifted?: boolean;
  usedSlots: Record<string, string>;
  lockedSlots: Record<string, string>;
  zoneExtraCosts: Record<string, { creditCost?: number; scrapCost?: number; label: string }>;
  freedSlotCosts: Record<string, true>;
  appliedSyncEvents: GameState["appliedSyncEvents"];
  log: string[];
  collection: SavedCard[];
  crew: SavedCard[];
  deck: SavedCard[];
  hand: SavedCard[];
  discard: SavedCard[];
  placed: SavedPlaced[];
  logged: SavedCard[];
  market: SavedCard[];
  marketDeck: SavedCard[];
  activeJobs: SavedJob[];
  jobsDeck: SavedJob[];
  jobsDiscard: SavedJob[];
}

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
    jobsDeck: state.jobsDeck.map((j) => serializeJob(j)),
    jobsDiscard: state.jobsDiscard.map((j) => serializeJob(j)),
  };

  try {
    localStorage.setItem(SAVE_KEY[mode], JSON.stringify(saved));
  } catch {
    // localStorage full or unavailable — fail silently
  }
}

export function loadGame(mode: "story" | "survival"): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY[mode]);
  if (!raw) return null;

  let saved: SavedState;
  try {
    saved = JSON.parse(raw) as SavedState;
  } catch {
    return null;
  }

  if (saved.version !== SAVE_VERSION) return null;

  // Migrate old saves: actions → energy
  const migratedSaved = saved as any;
  if (!migratedSaved.energy && migratedSaved.actions !== undefined) {
    migratedSaved.energy = migratedSaved.actions;
    migratedSaved.energyMax = migratedSaved.actionsMax;
  }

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
    mode: migratedSaved.mode,
    cycle: migratedSaved.cycle,
    phase: migratedSaved.phase,
    tutStep: migratedSaved.tutStep,
    scrap: migratedSaved.scrap, parts: migratedSaved.parts, tech: migratedSaved.tech,
    credits: migratedSaved.credits, req: migratedSaved.req,
    corpInf: migratedSaved.corpInf, localInf: migratedSaved.localInf, explorerInf: migratedSaved.explorerInf,
    handSize: migratedSaved.handSize, energy: migratedSaved.energy, energyMax: migratedSaved.energyMax,
    used: migratedSaved.used,
    activeJobsMax: migratedSaved.activeJobsMax,
    jobsCompletedThisBlock: migratedSaved.jobsCompletedThisBlock,
    syncJobTarget: migratedSaved.syncJobTarget,
    strikes: migratedSaved.strikes,
    reserveBought: migratedSaved.reserveBought, reserveMax: migratedSaved.reserveMax,
    drawnThisCycle: migratedSaved.drawnThisCycle,
    syncNumber: migratedSaved.syncNumber, syncBudgetBase: migratedSaved.syncBudgetBase,
    syncMaxEvents: migratedSaved.syncMaxEvents,
    syncBudgetBonus: migratedSaved.syncBudgetBonus,
    syncShopPurchases: migratedSaved.syncShopPurchases,
    cardUpgrades: migratedSaved.cardUpgrades,
    boardUpgradeIds: migratedSaved.boardUpgradeIds,
    survivalJobBudgetBase: migratedSaved.survivalJobBudgetBase, deckBudget: migratedSaved.deckBudget, cycleCapLifted: migratedSaved.cycleCapLifted ?? false,
    usedSlots: migratedSaved.usedSlots,
    lockedSlots: migratedSaved.lockedSlots,
    zoneExtraCosts: migratedSaved.zoneExtraCosts,
    freedSlotCosts: migratedSaved.freedSlotCosts,
    appliedSyncEvents: migratedSaved.appliedSyncEvents,
    log: migratedSaved.log,
    collection: filterCards(migratedSaved.collection),
    crew: filterCards(migratedSaved.crew),
    deck: filterCards(migratedSaved.deck),
    hand: filterCards(migratedSaved.hand),
    discard: filterCards(migratedSaved.discard),
    placed: migratedSaved.placed.map((p: any) => {
      const card = dc({ id: p.cardId, baseId: p.cardBaseId });
      return card ? { card, zoneId: p.zoneId, slot: p.slot } : null;
    }).filter((p: any): p is NonNullable<typeof p> => p !== null),
    logged: filterCards(migratedSaved.logged),
    market: filterCards(migratedSaved.market),
    marketDeck: filterCards(migratedSaved.marketDeck),
    activeJobs: filterActiveJobs(migratedSaved.activeJobs),
    jobsDeck: filterJobs(migratedSaved.jobsDeck),
    jobsDiscard: filterJobs(migratedSaved.jobsDiscard),
    // Runtime-only — reset
    pendingDispatch: [],
    sel: null,
    syncDebug: null,
  };

  return reapplyUpgrades(restored);
}

export function hasSave(mode: "story" | "survival"): boolean {
  return !!localStorage.getItem(SAVE_KEY[mode]);
}

export function clearSave(mode: "story" | "survival"): void {
  localStorage.removeItem(SAVE_KEY[mode]);
}

export function getSaveInfo(mode: "story" | "survival"): { cycle: number; savedAt: number } | null {
  const raw = localStorage.getItem(SAVE_KEY[mode]);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as Partial<SavedState>;
    if (!saved.cycle || !saved.savedAt) return null;
    return { cycle: saved.cycle, savedAt: saved.savedAt };
  } catch {
    return null;
  }
}
