/**
 * Market deck — the 30-card pool shuffled at game start.
 * Four cards are dealt face-up to the market row; the rest stay in marketDeck.
 * The row only refreshes at SYNC, not after individual purchases.
 *
 * Cards are grouped by Req cost (rc). Add new cards by appending factory
 * functions and including two instances in MKT (one instance for rarer cards).
 */

import { DEFAULT_PALETTE as C, FC } from "./colors";
import { newCard } from "./card-builder";
import { auditorMarsh, forewomanRieke, scoutTavi } from "./data-crew";
import {
  addEnergy,
  addInf,
  addMoney,
  addParts,
  addProgress,
  addReq,
  addScrap,
  addTech,
  addToMarket,
  burn,
  burnAfterPlay,
  comboByInf,
  comboByName,
  cycle,
  draw,
  guard,
  hasInf,
  hasMoney,
  hasParts,
  hasScrap,
  noop,
  payMoney,
  payParts,
  payScrap,
  pickOne,
  pipe,
} from "./effects";
import type { Card } from "./types";

// ── Card factories (×2 copies each unless noted) ──────────────────────────

const mkPostedBounty = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Posted Bounty",
    zones: ["market", "docks"], rc: 2, accent: C.warn1,
    dispatch: addScrap(1), log: addReq(1),
  });

const mkShiftSwap = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Shift Swap",
    zones: ["connect", "corp", "docks"], rc: 2, accent: C.warn1,
    dispatch: addMoney(1), log: addReq(2),
  });

const mkLocalSupplier = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Local Supplier",
    zones: ["local", "market", "docks"], rc: 2, accent: C.ok1,
    dispatch: addParts(1), log: addInf("localInf", 1),
  });

const mkTriageProtocol = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Triage Protocol",
    zones: ["market", "connect", "docks"], rc: 2, accent: C.info1,
    dispatch: cycle(), log: addReq(1),
  });

const mkPing = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "PING",
    zones: ["connect", "market", "docks"], rc: 2, accent: C.pri,
    dispatch: pickOne([
      { label: [["corp+"]], check: () => true, effect: addInf("corpInf", 1) },
      { label: [["local+"]], check: () => true, effect: addInf("localInf", 1) },
      { label: [["explore+"]], check: () => true, effect: addInf("explorerInf", 1) },
    ]),
    log: addReq(1),
  });

const mkTradeNegotiation = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Trade Negotiation",
    zones: ["market", "corp", "docks"], rc: 3, accent: C.warn1,
    dispatch: pickOne([
      { label: [["S", 2], "=>", ["M", 4]], check: hasScrap(2), effect: pipe(payScrap(2), addMoney(4)) },
      { label: [["M", 2], "=>", ["S", 3]], check: hasMoney(2), effect: pipe(payMoney(2), addScrap(3)) },
    ]),
    log: addReq(2),
  });

const mkInventoryAudit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Inventory Audit",
    zones: ["market", "connect", "corp", "local"], rc: 3, accent: C.dim,
    dispatch: draw(1), log: addReq(1),
  });

const mkSectorSurvey = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Sector Survey",
    zones: ["explore", "connect", "docks"], rc: 3, accent: FC.explore,
    dispatch: pickOne([
      { label: [["P"]], check: () => true, effect: addParts(1) },
      { label: ["-1", ["P"], "=>", ["D"]], check: hasParts(1), effect: pipe(payParts(1), draw(1)) },
    ]),
    log: addInf("explorerInf", 1),
  });

const mkScrapDealer = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Scrap Dealer",
    zones: ["market", "docks", "local"], rc: 3, accent: C.warn1,
    dispatch: pipe(burn(1), addMoney(3)),
    log: addScrap(1),
  });

// ── Combo families (name-prefix synergies) ────────────────────────────────

// Settlement family — pairs with starter "Settlement Volunteer".
const mkSettlementOutpost = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Settlement Outpost",
    zones: ["local", "market"], rc: 3, accent: C.ok1,
    dispatch: comboByName("Settlement", "each", addInf("localInf", 1)),
    log: addReq(2),
  });

const mkSettlementCharter = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Settlement Charter",
    zones: ["local", "connect"], rc: 4, accent: C.ok1,
    dispatch: pipe(addParts(1), comboByName("Settlement", "each", addScrap(1))),
    log: pipe(addInf("localInf", 2), addMoney(2)),
  });

// Automation family — pairs with starter "Station Automation".
const mkAutomationModule = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Automation Module",
    zones: ["shop", "docks"], rc: 3, accent: C.dim,
    dispatch: comboByName("Automation", "each", addProgress(1)),
    log: addReq(1),
  });

const mkAutomationRelay = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Automation Relay",
    zones: ["docks", "market"], rc: 4, accent: C.dim,
    dispatch: pipe(addParts(1), comboByName("Automation", "any", draw(1))),
    log: addReq(1),
  });

const mkAutomationKernel = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Automation Kernel",
    zones: ["shop", "docks"], rc: 5, accent: C.dim,
    dispatch: comboByName("Automation", "none", addTech(1)),
    log: addReq(2),
  });

// Corporate family — pairs with existing market card "Corporate Liaison".
const mkCorporateAudit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Corporate Audit",
    zones: ["corp", "market"], rc: 3, accent: FC.corp,
    dispatch: comboByName("Corporate", "each", addMoney(1)),
    log: addReq(1),
  });

const mkCorporateMemo = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Corporate Memo",
    zones: ["corp", "connect"], rc: 4, accent: FC.corp,
    dispatch: pipe(addMoney(1), comboByName("Corporate", "any", addInf("corpInf", 1))),
    log: addReq(2),
  });

// Sector family — pairs with existing market card "Sector Survey".
const mkSectorBeacon = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Sector Beacon",
    zones: ["explore", "connect"], rc: 3, accent: FC.explore,
    dispatch: comboByName("Sector", "each", addInf("explorerInf", 1)),
    log: addReq(1),
  });

const mkSectorProbe = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Sector Probe",
    zones: ["explore"], rc: 4, accent: FC.explore,
    dispatch: pipe(addTech(1), comboByName("Sector", "any", draw(1))),
    log: addInf("explorerInf", 1),
  });

// ── Influence-gated cards ─────────────────────────────────────────────────

const mkCorporateKickback = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Corporate Kickback",
    zones: ["corp", "market", "connect"], rc: 4, accent: FC.corp,
    dispatch: guard(hasInf("corpInf", 2), addEnergy(1), { gateLabel: "≥2 Corp" }),
    log: addReq(1),
  });

const mkLocalTownhall = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Local Townhall",
    zones: ["local", "connect", "docks"], rc: 3, accent: C.ok1,
    dispatch: guard(hasInf("localInf", 3), draw(2), { gateLabel: "≥3 Local" }),
    log: pipe(addReq(2), addMoney(1)),
  });

const mkExplorerDispatch = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Explorer Dispatch",
    zones: ["explore", "docks"], rc: 4, accent: FC.explore,
    dispatch: guard(hasInf("explorerInf", 2), addTech(1), { gateLabel: "≥2 Explorer" }),
    log: pipe(addReq(2), addInf("explorerInf", 1)),
  });

const mkCorporatePayroll = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Corporate Payroll",
    zones: ["corp"], rc: 5, accent: FC.corp,
    dispatch: comboByInf("corpInf", "each", addMoney(1)),
    log: addReq(2),
  });

const mkLocalMarketDay = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Local Market Day",
    zones: ["local", "market"], rc: 5, accent: C.ok1,
    dispatch: comboByInf("localInf", "each", addScrap(1)),
    log: addReq(1),
  });

const mkExplorerDossier = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Explorer Dossier",
    zones: ["explore", "connect"], rc: 5, accent: FC.explore,
    dispatch: comboByInf("explorerInf", "any", draw(1)),
    log: addInf("explorerInf", 1),
  });

// ── Faction recruit cards ─────────────────────────────────────────────────
// Each pushes a faction-themed crew prospect onto the top of the market row,
// then burns itself. The player still has to pay the prospect's `rc` in Req
// to hire it; once bought, it lands in discard, then drawPhase promotes it
// into the permanent roster on the next cycle.

const mkCorporateRecruit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Corporate Recruit",
    zones: ["corp", "connect"], rc: 2, accent: FC.corp,
    dispatch: pipe(addToMarket(auditorMarsh), burnAfterPlay()),
    log: noop(),
  });

const mkLocalRecruit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Local Recruit",
    zones: ["local", "connect"], rc: 2, accent: C.ok1,
    dispatch: pipe(addToMarket(forewomanRieke), burnAfterPlay()),
    log: noop(),
  });

const mkExplorerRecruit = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Explorer Recruit",
    zones: ["explore", "connect"], rc: 2, accent: FC.explore,
    dispatch: pipe(addToMarket(scoutTavi), burnAfterPlay()),
    log: noop(),
  });

// Staged content; keep these factory functions referenced so TS doesn't
// complain while they're being iterated on.
void [mkCorporateRecruit, mkLocalRecruit, mkExplorerRecruit];

// ── Full 30-card market deck ───────────────────────────────────────────────

/** Full market deck. Shuffled at game start; 4 dealt to the market row. */
export const MKT: Card[] = [
  // ── Tier 1 RC 2 (×2 each = 10 cards) ─────────────────────────────────
  mkPostedBounty("m_bounty1"),    mkPostedBounty("m_bounty2"),
  mkShiftSwap("m_shift1"),        mkShiftSwap("m_shift2"),
  mkLocalSupplier("m_supply1"),   mkLocalSupplier("m_supply2"),
  mkTriageProtocol("m_triage1"),  mkTriageProtocol("m_triage2"),
  mkPing("m_ping1"),              mkPing("m_ping2"),

  // ── Tier 2 RC 3 (×2 each = 10 cards) ─────────────────────────────────
  mkTradeNegotiation("m_trade1"), mkTradeNegotiation("m_trade2"),
  mkInventoryAudit("m_inv1"),     mkInventoryAudit("m_inv2"),
  mkSectorSurvey("m_survey1"),    mkSectorSurvey("m_survey2"),
  // mkEldersTrust("m_elders1"),     mkEldersTrust("m_elders2"),
  mkScrapDealer("m_scrap1"),      mkScrapDealer("m_scrap2"),

  // ── Tier 3 RC 4 (×1 each = 3 cards) ──────────────────────────────────
  newCard({
    id: "m_amplifier", type: "OPP", name: "Signal Amplifier",
    zones: ["connect", "explore"], rc: 4, accent: C.info1,
    dispatch: draw(2), log: addReq(2),
  }),
  // newCard({
  //   id: "m_fork", type: "OPP", name: "FORK",
  //   zones: ["connect", "docks"], rc: 4, accent: C.pri,
  //   dispatch: pipe(draw(1), addEnergy(1)), log: addReq(1),
  // }),
  newCard({
    id: "m_liaison", type: "OPP", name: "Corporate Liaison",
    zones: ["corp", "connect"], rc: 4, accent: FC.corp,
    dispatch: pipe(addMoney(2), addInf("corpInf", 1)), log: addReq(1),
  }),

  // ── Tier 4 RC 5 (×1 each = 6 cards) ──────────────────────────────────
  newCard({
    id: "m_emreq", type: "OPP", name: "Emergency Req.",
    zones: ["connect", "market", "docks"], rc: 5, accent: C.warn1,
    dispatch: addParts(2), log: addReq(3),
  }),
  newCard({
    id: "m_transit", type: "OPP", name: "Transit Contact",
    zones: ["corp", "local", "explore", "connect"], rc: 5, accent: C.pri,
    dispatch: pickOne([
      { label: [["corp+"]], check: () => true, effect: addInf("corpInf", 1) },
      { label: [["local+"]], check: () => true, effect: addInf("localInf", 1) },
      { label: [["explore+"]], check: () => true, effect: addInf("explorerInf", 1) },
    ]),
    log: addReq(2),
  }),
  newCard({
    id: "m_decrypt", type: "OPP", name: "DECRYPT",
    zones: ["explore", "connect"], rc: 5, accent: FC.explore,
    dispatch: pipe(draw(1), burn(1)),
    log: pipe(addReq(2), addInf("explorerInf", 1)),
  }),
  newCard({
    id: "m_salvage", type: "OPP", name: "Anomalous Salvage",
    zones: ["explore"], rc: 5, accent: FC.explore,
    dispatch: addTech(1),
    log: pipe(addReq(2), addInf("explorerInf", 1)),
  }),
  // newCard({
  //   id: "m_sudo", type: "OPP", name: "SUDO",
  //   zones: ["corp", "connect"], rc: 5, accent: C.err1,
  //   dispatch: addMoney(3),
  //   log: pipe(addReq(2), spendInf("corpInf", 1)),
  // }),
  // newCard({
  //   id: "m_mirror", type: "OPP", name: "MIRROR",
  //   zones: ["connect", "shop", "docks"], rc: 5, accent: C.pri,
  //   dispatch: pipe(draw(2), burnAfterPlay()),
  //   log: addReq(2),
  // }),

  // ── Combo families: name-prefix synergies ────────────────────────────
  mkSettlementOutpost("m_settle_outpost"),
  mkSettlementCharter("m_settle_charter"),
  mkAutomationModule("m_auto_module"),
  mkAutomationRelay("m_auto_relay"),
  mkAutomationKernel("m_auto_kernel"),
  mkCorporateAudit("m_corp_audit"),
  mkCorporateMemo("m_corp_memo"),
  mkSectorBeacon("m_survey_beacon"),
  mkSectorProbe("m_survey_probe"),

  // ── Influence-gated cards ────────────────────────────────────────────
  mkCorporateKickback("m_corp_kickback"),
  mkLocalTownhall("m_local_townhall"),
  mkExplorerDispatch("m_explore_dispatch"),
  mkCorporatePayroll("m_corp_payroll"),
  mkLocalMarketDay("m_local_market_day"),
  mkExplorerDossier("m_explorer_dossier"),

  // ── Faction recruit cards (×1 each) ──────────────────────────────────
  mkCorporateRecruit("m_recruit_corp"),
  mkLocalRecruit("m_recruit_local"),
  mkExplorerRecruit("m_recruit_explore"),

  // ── Tier 5 RC 6 (×1) ──────────────────────────────────────────────────
  newCard({
    id: "m_favor", type: "OPP", name: "Overseer's Favor",
    zones: ["corp"], rc: 6, accent: FC.corp,
    dispatch: addMoney(4),
    log: addReq(3),
  }),
];
