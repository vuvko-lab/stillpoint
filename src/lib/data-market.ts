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
import {
  addEnergy,
  addInf,
  addMoney,
  addParts,
  addReq,
  addScrap,
  addTech,
  burn,
  burnAfterPlay,
  cycle,
  draw,
  hasMoney,
  hasParts,
  hasScrap,
  payMoney,
  payParts,
  payScrap,
  pickOne,
  pipe,
  spendInf,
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

const mkEldersTrust = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Elder's Trust",
    zones: ["local", "market"], rc: 3, accent: FC.local,
    dispatch: pipe(addScrap(2), addInf("localInf", 1)),
    log: addReq(1),
  });

const mkScrapDealer = (id: string): Card =>
  newCard({
    id, type: "OPP", name: "Scrap Dealer",
    zones: ["market", "docks", "local"], rc: 3, accent: C.warn1,
    dispatch: pipe(burn(1), addMoney(3)),
    log: addScrap(1),
  });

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
  mkEldersTrust("m_elders1"),     mkEldersTrust("m_elders2"),
  mkScrapDealer("m_scrap1"),      mkScrapDealer("m_scrap2"),

  // ── Tier 3 RC 4 (×1 each = 3 cards) ──────────────────────────────────
  newCard({
    id: "m_amplifier", type: "OPP", name: "Signal Amplifier",
    zones: ["connect", "explore"], rc: 4, accent: C.info1,
    dispatch: draw(2), log: addReq(2),
  }),
  newCard({
    id: "m_fork", type: "OPP", name: "FORK",
    zones: ["connect", "docks"], rc: 4, accent: C.pri,
    dispatch: pipe(draw(1), addEnergy(1)), log: addReq(1),
  }),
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
    zones: ["corp", "local", "explore"], rc: 5, accent: C.pri,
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
  newCard({
    id: "m_sudo", type: "OPP", name: "SUDO",
    zones: ["corp", "connect"], rc: 5, accent: C.err1,
    dispatch: addMoney(3),
    log: pipe(addReq(2), spendInf("corpInf", 1)),
  }),
  newCard({
    id: "m_mirror", type: "OPP", name: "MIRROR",
    zones: ["connect", "shop", "docks"], rc: 5, accent: C.pri,
    dispatch: pipe(draw(2), burnAfterPlay()),
    log: addReq(2),
  }),

  // ── Tier 5 RC 6 (×1) ──────────────────────────────────────────────────
  newCard({
    id: "m_favor", type: "OPP", name: "Overseer's Favor",
    zones: ["corp"], rc: 6, accent: FC.corp,
    dispatch: addMoney(4),
    log: addReq(3),
  }),
];
