/**
 * Static game data: keywords, cards, zones, narratives.
 *
 * Colors referenced from [colors.ts](./colors.ts) are captured at module
 * load time into these plain strings. That means the Config panel's
 * "palette preset" switch does NOT recolor this data (by design —
 * keyword/card/narrative accents are semantic rather than theming).
 */

import { C, FC, FC0, RC } from "./colors";
import type { ResourceKey } from "./colors";
import { burnHand, cycleHand, drawN } from "./game-logic";
import type {
  ActionIcon,
  ActionKey,
  Card,
  Keyword,
  Narrative,
  Zone,
} from "./types";

/** Short resource-letter tooltips shown by the `G` atom. */
export const RDESC: Partial<Record<ResourceKey, string>> = {
  S: "Scrap — Common salvage material. Gathered from locals and connections.",
  P: "Parts — Refined components. Fabricated from Scrap at the Workshop.",
  T: "Tech — Rare advanced components. Source: Premium Stock, Explorers.",
  M: "Money — Station currency. Earned from Corporate. Pays overhead at sync.",
};

/** Long-form resource labels shown inside glyph popovers. */
export const RNAME_FULL: Partial<Record<ResourceKey, string>> = {
  S: "Scrap",
  P: "Parts",
  T: "Tech",
  M: "Money",
};

/** Action-icon map keyed by the `ActionKey` used inside glyph tuples. */
export const ACT_ICONS: Record<ActionKey, ActionIcon> = {
  D: {
    icon: "■",
    color: C.ok1,
    label: "Draw",
    desc: "Draw cards from draw pile into your hand.",
  },
  X: {
    icon: "▼",
    color: C.err1,
    label: "Burn",
    desc: "Remove a card from your deck permanently. Thins your deck.",
  },
  W: {
    icon: "♻",
    color: "#a86dd9",
    label: "Cycle",
    desc: "Discard a card then draw a replacement. Filters your hand.",
  },
  A: {
    icon: "★",
    color: C.ok1,
    label: "+Action",
    desc: "Gain an extra dispatch action this cycle.",
  },
  V: {
    icon: "▶",
    color: "#d45b5b",
    label: "Progress",
    desc: "Dock job progress. Reach the target before sync to avoid a strike.",
  },
};

/** Keyword tooltips used by the `KeyTip` atom. */
export const KEYWORDS: Record<string, Keyword> = {
  Dispatch: {
    title: "Dispatch",
    color: C.pri,
    desc: "Place a card at a zone slot. Uses 1 action. The card's dispatch effect triggers, then it goes to discard.",
  },
  Log: {
    title: "Log",
    color: C.pri,
    desc: "End your dispatch phase. All remaining hand cards trigger their Log effects and earn Req.",
  },
  Req: {
    title: "Requisition (Req)",
    color: "#6b8cff",
    desc: "Per-cycle currency earned from zone slots and logging. Spend on market cards, dock progress, or faction influence. Resets each cycle.",
  },
  Overhead: {
    title: "Overhead",
    color: C.warn1,
    desc: "Total maintenance cost of all your cards. Paid in Money at each sync (every 5 cycles). Can't pay = lose Corporate influence.",
  },
  Sync: {
    title: "Sync Audit",
    color: C.warn1,
    desc: "Happens every 5 cycles. Dock job deadline, overhead payment, and Corporate review. Miss the dock target = STRIKE.",
  },
  Strike: {
    title: "Strike",
    color: C.err1,
    desc: "Penalty for missing dock deadlines or unpaid overhead. 3 strikes = contract terminated. Game over.",
  },
  Scrap: {
    title: "Scrap (S)",
    color: C.ok1,
    desc: "Common resource. Gathered from salvage and local contacts. Used to fabricate Parts or traded for Money.",
  },
  Parts: {
    title: "Parts (P)",
    color: C.info1,
    desc: "Refined components. Made from Scrap at the Workshop. Used for dock repairs and Connections.",
  },
  Tech: {
    title: "Tech (T)",
    color: C.pri,
    desc: "Rare advanced components. Source: Premium Stock, Explorers. Sink: gated faction slots.",
  },
  Money: {
    title: "Money (M)",
    color: C.warn1,
    desc: "Station currency. Earned from Corporate and trade. Pays overhead at sync. Also buys Premium Stock.",
  },
  Crew: {
    title: "Crew Card",
    color: C.pri,
    desc: "Permanent card. Always returns to hand at start of each cycle. Has a dispatch bonus and log effect.",
  },
  Influence: {
    title: "Faction Influence",
    color: "#9b6dd7",
    desc: "Reputation with a faction (0-5). Earned by dispatching to faction zones. Unlocks gated slots at level 5.",
  },
  Progress: {
    title: "Dock Progress",
    color: C.err1,
    desc: "Work toward the current dock job target. Earned at the Docks zone. Must reach the target before sync or get a strike.",
  },
};

/** Permanent crew roster — always in hand at start of each cycle. */
export const CREW: Card[] = [
  {
    id: "voss",
    type: "CREW",
    name: "Voss",
    title: "Chief Mechanic",
    zones: ["market", "local", "shop", "docks"],
    oh: 5,
    disp: ["+1", ["P"]],
    dispatchFn: (s) => ({ ...s, parts: s.parts + 1 }),
    logE: ["+1", ["S"]],
    logReq: 1,
    logFn: (s) => ({ ...s, scrap: s.scrap + 1 }),
    accent: C.info1,
    tip: "Crew. Reliable mechanic. Dispatch for Parts, Log for Scrap + Req.",
  },
  {
    id: "chen",
    type: "CREW",
    name: "Chen",
    title: "Maintenance Lead",
    zones: ["market", "connect", "corp", "local", "explore", "shop", "docks"],
    oh: 5,
    disp: ["Pay 2", ["M"], "→ Draw 1"],
    dispatchOptional: true,
    dispatchCheck: (s) => s.credits >= 2,
    dispatchFn: (s) => {
      const t = { ...s, credits: s.credits - 2 };
      // Draw 1 card from deck
      if (!t.deck.length) {
        t.deck = [...t.discard.filter((c) => c.type !== "CREW")].sort(
          () => Math.random() - 0.5,
        );
        t.discard = t.discard.filter((c) => c.type === "CREW");
      }
      if (t.deck.length) {
        const drawn = t.deck.pop();
        if (drawn) t.hand = [...t.hand, drawn];
      }
      return t;
    },
    logE: null,
    logReq: 2,
    logFn: (s) => s,
    accent: C.ok1,
    tip: "Crew. Goes anywhere. Optionally spend 2M to draw 1 card, or just Log for 2 Req.",
  },
];

/** Starter opportunity deck. */
export const OPP: Card[] = [
  {
    id: "vol1",
    type: "OPP",
    name: "Settlement Volunteer",
    zones: ["market", "local", "docks"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: ["+1 Local inf"],
    logReq: 0,
    logFn: (s) => ({ ...s, localInf: Math.min(5, s.localInf + 1) }),
    accent: C.warn1,
    tip: "Starter. No dispatch bonus. Log grants Local influence.",
  },
  {
    id: "vol2",
    type: "OPP",
    name: "Settlement Volunteer",
    zones: ["market", "local", "docks"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: ["+1 Local inf"],
    logReq: 0,
    logFn: (s) => ({ ...s, localInf: Math.min(5, s.localInf + 1) }),
    accent: C.warn1,
    tip: "Starter. No dispatch bonus. Log grants Local influence.",
  },
  {
    id: "au1",
    type: "OPP",
    name: "Station Automation",
    zones: ["market", "connect", "docks"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: null,
    logReq: 1,
    logFn: (s) => s,
    accent: C.dim,
    tip: "Starter. No dispatch bonus. Log for 1 Req only.",
  },
  {
    id: "au2",
    type: "OPP",
    name: "Station Automation",
    zones: ["market", "connect", "docks"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: null,
    logReq: 1,
    logFn: (s) => s,
    accent: C.dim,
    tip: "Starter. No dispatch bonus. Log for 1 Req only.",
  },
  {
    id: "di1",
    type: "OPP",
    name: "Routine Dispatch",
    zones: ["market", "connect", "corp"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: null,
    logReq: 2,
    logFn: (s) => s,
    accent: C.warn1,
    tip: "Starter. No dispatch bonus. Log for 2 Req — your best Req starter.",
  },
  {
    id: "di2",
    type: "OPP",
    name: "Routine Dispatch",
    zones: ["market", "connect", "corp"],
    oh: 1,
    disp: ["—"],
    dispatchFn: (s) => s,
    logE: null,
    logReq: 2,
    logFn: (s) => s,
    accent: C.warn1,
    tip: "Starter. No dispatch bonus. Log for 2 Req — your best Req starter.",
  },
];

/** Market row — cards the player can buy into the reserve. */
export const MKT: Card[] = [
  {
    id: "m_bounty",
    type: "OPP",
    name: "Posted Bounty",
    zones: ["market", "docks"],
    oh: 2,
    rc: 2,
    disp: ["+1", ["S"]],
    dispatchFn: (s) => ({ ...s, scrap: s.scrap + 1 }),
    logE: null,
    logReq: 1,
    logFn: (s) => s,
    accent: C.warn1,
    tip: "Cheap. Dispatch for Scrap, Log for 1 Req. Overhead: 2M/sync.",
  },
  {
    id: "m_shift",
    type: "OPP",
    name: "Shift Swap",
    zones: ["connect", "corp", "docks"],
    oh: 2,
    rc: 2,
    disp: ["+1", ["M"]],
    dispatchFn: (s) => ({ ...s, credits: s.credits + 1 }),
    logE: null,
    logReq: 2,
    logFn: (s) => s,
    accent: C.warn1,
    tip: "Cheap. Dispatch for Money, Log for 2 Req. Access Corp zone.",
  },
  {
    id: "m_supplier",
    type: "OPP",
    name: "Local Supplier",
    zones: ["local", "market", "docks"],
    oh: 2,
    rc: 2,
    disp: ["+1", ["P"]],
    dispatchFn: (s) => ({ ...s, parts: s.parts + 1 }),
    logE: ["+1 Local inf"],
    logReq: 0,
    logFn: (s) => ({ ...s, localInf: Math.min(5, s.localInf + 1) }),
    accent: C.ok1,
    tip: "Cheap. Dispatch for Parts, Log for Local influence. No Req.",
  },
  {
    id: "m_trade",
    type: "OPP",
    name: "Trade Negotiation",
    zones: ["market", "corp", "docks"],
    oh: 3,
    rc: 3,
    disp: ["2", ["S"], "→4", ["M"], " or 2", ["M"], "→3", ["S"]],
    dispatchOptional: true,
    dispatchOptions: [
      {
        label: ["2", ["S"], " → 4", ["M"]],
        check: (s) => s.scrap >= 2,
        fn: (s) => ({ ...s, scrap: s.scrap - 2, credits: s.credits + 4 }),
      },
      {
        label: ["2", ["M"], " → 3", ["S"]],
        check: (s) => s.credits >= 2,
        fn: (s) => ({ ...s, credits: s.credits - 2, scrap: s.scrap + 3 }),
      },
    ],
    dispatchFn: (s) => s, // fallback, not used directly
    logE: null,
    logReq: 2,
    logFn: (s) => s,
    accent: C.warn1,
    tip: "Choose: sell 2 Scrap for 4 Money, or buy 3 Scrap for 2 Money. Log for 2 Req.",
  },
];

/** Zone layout — 3 factions, 3 commons, workshop, docks. */
export const ZONES: Zone[] = [
  {
    id: "corp",
    name: "CORPORATE",
    icon: "🏛",
    type: "faction",
    fk: "corpInf",
    color: FC.corp,
    color0: FC0.corp,
    tip: "Dispatch here for +1 Corporate influence. Money and authority.",
    slots: [
      {
        name: "File Report",
        cost: null,
        costTxt: "Free",
        reward: ["+2", ["M"]],
        check: () => true,
        pay: (s) => s,
        fx: (s) => ({ ...s, credits: s.credits + 2 }),
        tip: "Free action. Gain 2 Money. No cost, always available.",
      },
      {
        name: "Executive Contract",
        cost: [2, ["T"]],
        costTxt: ["2", ["T"]],
        reward: ["+7", ["M"], " ", ["A"]],
        gate: "Corp ≥ 5",
        check: (s) => s.tech >= 2 && s.corpInf >= 5,
        pay: (s) => ({ ...s, tech: s.tech - 2 }),
        fx: (s) => ({
          ...s,
          credits: s.credits + 7,
          actions: s.actions + 1,
        }),
        tip: "Spend 2 Tech for massive payout: 7 Money + extra dispatch action this turn. Requires Corporate influence ≥ 5.",
      },
    ],
  },
  {
    id: "local",
    name: "LOCALS",
    icon: "👥",
    type: "faction",
    fk: "localInf",
    color: FC.local,
    color0: FC0.local,
    tip: "Dispatch here for +1 Local influence. Community and scrap.",
    slots: [
      {
        name: "Community Aid",
        cost: null,
        costTxt: "Free",
        reward: ["+1", ["S"], " ", ["W"]],
        check: () => true,
        pay: (s) => s,
        fx: (s) => cycleHand({ ...s, scrap: s.scrap + 1 }),
        tip: "Free. Gain 1 Scrap and cycle a card from hand (discard 1, draw 1).",
      },
      {
        name: "Elder Council",
        cost: [1, ["P"]],
        costTxt: ["1", ["P"]],
        reward: ["+3", ["S"], " ", ["R", 2]],
        gate: "Local ≥ 5",
        check: (s) => s.parts >= 1 && s.localInf >= 5,
        pay: (s) => ({ ...s, parts: s.parts - 1 }),
        fx: (s) => ({ ...s, scrap: s.scrap + 3, req: s.req + 2 }),
        tip: "Spend 1 Part for 3 Scrap and 2 Req. Requires Local influence ≥ 5.",
      },
    ],
  },
  {
    id: "explore",
    name: "EXPLORERS",
    icon: "🔭",
    type: "faction",
    fk: "explorerInf",
    color: FC.explore,
    color0: FC0.explore,
    tip: "Dispatch here for +1 Explorer influence. Research and card draw.",
    slots: [
      {
        name: "Field Research",
        cost: null,
        costTxt: "Free",
        reward: [["W"], " ", ["D", 1]],
        check: () => true,
        pay: (s) => s,
        fx: (s) => drawN(cycleHand(s), 1),
        tip: "Free. Cycle a card from hand (discard 1, draw 1) then draw 1 more.",
      },
      {
        name: "Deep Analysis",
        cost: [3, ["T"]],
        costTxt: ["3", ["T"]],
        reward: [["X", 1], " ", ["D", 2]],
        gate: "Exp ≥ 5",
        check: (s) => s.tech >= 3 && s.explorerInf >= 5,
        pay: (s) => ({ ...s, tech: s.tech - 3 }),
        fx: (s) => burnHand(s, 2),
        tip: "Spend 3 Tech. Burn a random card from hand (removed from the game) and draw 2. Deck thinning + refill. Requires Explorer ≥ 5.",
      },
    ],
  },
  {
    id: "market",
    name: "OPEN MARKET",
    icon: "🏪",
    type: "common",
    color: C.pri,
    tip: "Public economy. Anyone can walk in. Time and money.",
    slots: [
      {
        name: "Browse",
        cost: null,
        costTxt: "Free",
        reward: ["+1", ["M"], ", +1", ["P"]],
        check: () => true,
        pay: (s) => s,
        fx: (s) => ({ ...s, credits: s.credits + 1, parts: s.parts + 1 }),
        tip: "Free. Gain 1 Money and 1 Part. Reliable early-game action.",
      },
      {
        name: "Bargain Bin",
        cost: [2, ["M"]],
        costTxt: ["2", ["M"]],
        reward: ["+3", ["S"], " ", ["R", 1]],
        check: (s) => s.credits >= 2,
        pay: (s) => ({ ...s, credits: s.credits - 2 }),
        fx: (s) => ({ ...s, scrap: s.scrap + 3, req: s.req + 1 }),
        tip: "Spend 2 Money for 3 Scrap and 1 Req. Good Scrap source.",
      },
      {
        name: "Premium Stock",
        cost: [5, ["M"]],
        costTxt: ["5", ["M"]],
        reward: ["+1", ["T"], " ", ["D", 2]],
        check: (s) => s.credits >= 5,
        pay: (s) => ({ ...s, credits: s.credits - 5 }),
        fx: (s) => drawN({ ...s, tech: s.tech + 1 }, 2),
        tip: "Spend 5 Money for 1 Tech and draw 2 cards. Expensive but powerful.",
      },
    ],
  },
  {
    id: "connect",
    name: "CONNECTIONS",
    icon: "🤝",
    type: "common",
    color: C.pri,
    tip: "Hidden economy. Favors and back channels.",
    slots: [
      {
        name: "Ask Around",
        cost: null,
        costTxt: "Free",
        reward: ["+1", ["S"], " ", ["R", 1]],
        check: () => true,
        pay: (s) => s,
        fx: (s) => ({ ...s, scrap: s.scrap + 1, req: s.req + 1 }),
        tip: "Free. Gain 1 Scrap and 1 Req. Safe, flexible action.",
      },
      {
        name: "Pull Strings",
        cost: [2, ["P"]],
        costTxt: ["2", ["P"]],
        reward: [["D", 1], " +2", ["M"]],
        check: (s) => s.parts >= 2,
        pay: (s) => ({ ...s, parts: s.parts - 2 }),
        fx: (s) => drawN({ ...s, credits: s.credits + 2 }, 1),
        tip: "Spend 2 Parts. Draw 1 card to hand and gain 2 Money.",
      },
    ],
  },
  {
    id: "shop",
    name: "WORKSHOP",
    icon: "⚒",
    type: "special",
    color: C.dim,
    tip: "Crew only. Convert raw materials into refined ones.",
    slots: [
      {
        name: "Fabricate",
        cost: [1, ["S"]],
        costTxt: ["1", ["S"]],
        reward: ["+1", ["P"]],
        check: (s) => s.scrap >= 1,
        pay: (s) => ({ ...s, scrap: s.scrap - 1 }),
        fx: (s) => ({ ...s, parts: s.parts + 1 }),
        tip: "Spend 1 Scrap to gain 1 Part. Only crew cards can be dispatched here.",
      },
    ],
  },
  {
    id: "docks",
    name: "DOCKS",
    icon: "⚓",
    type: "docks",
    color: C.pri,
    tip: "Universal access. Every card can dispatch here. Your primary job.",
    slots: [
      {
        name: "Standard Repair",
        cost: [1, ["P"]],
        costTxt: ["1", ["P"]],
        reward: [["V", 1]],
        check: (s) => s.parts >= 1,
        pay: (s) => ({ ...s, parts: s.parts - 1 }),
        fx: (s) => ({ ...s, jobProgress: s.jobProgress + 1 }),
        tip: "Spend 1 Part for 1 Job Progress. Reliable, steady repair work.",
      },
      {
        name: "Rush Job",
        cost: [2, ["S"], " + 2", ["P"]],
        costTxt: ["2", ["S"], "+2", ["P"]],
        reward: [["V", 2]],
        check: (s) => s.scrap >= 2 && s.parts >= 2,
        pay: (s) => ({ ...s, scrap: s.scrap - 2, parts: s.parts - 2 }),
        fx: (s) => ({ ...s, jobProgress: s.jobProgress + 2 }),
        tip: "Spend 2 Scrap + 2 Parts for 2 Progress. Fast but expensive.",
      },
    ],
  },
];

/** Scripted tutorial + early sync narratives. */
export const NARRATIVES: Narrative[] = [
  // ── Tutorial: Cycle 0 ──
  {
    id: "tut_intro",
    trigger: (s) => s.tutStep === 0 && s.phase === "tutorial",
    speaker: "CHEN",
    speakerColor: C.ok1,
    title: "Transfer Orders",
    paras: [
      "A woman in a worn maintenance jumpsuit meets you at the airlock. She doesn't smile, but there's something steady in the way she looks at you.",
      "\u201CYou're the new station manager. I'm Chen, maintenance lead. Welcome to DS-4 Stillpoint.\u201D",
      "She gestures at the dim corridor. \u201CYour corporate permissions are still being configured in the system, so faction channels are locked for now. Don't worry about that yet.\u201D",
      "\u201CThe next supply sync is coming up. We have one cycle to get ready \u2014 review the station, see what we're working with. I'll walk you through it.\u201D",
    ],
    choices: [
      {
        text: "\u201CLead the way.\u201D",
        effect: (s) => ({
          ...s,
          tutStep: 1,
          phase: "draw",
          cycle: 0,
          log: [...s.log, "\u25C6 Tutorial: Cycle 0 \u2014 Preparation"],
        }),
      },
    ],
  },
  {
    id: "tut_dispatch",
    trigger: (s) =>
      s.tutStep === 1 && s.phase === "dispatch" && s.used === 0,
    speaker: "CHEN",
    speakerColor: C.ok1,
    title: "Dispatch",
    paras: [
      "\u201CThis is the dispatch phase. You've got your hand \u2014 crew and opportunity cards. Each card can be sent to a zone slot on the board. That's one action.\u201D",
      "She taps the board display. \u201CFaction zones are locked until your permissions come through. But the Workshop, Market, and Connections are open.\u201D",
      "A stocky man in grease-stained overalls leans in through the doorway.",
      "\u201CVoss, chief mechanic. Nothing urgent on the docks right now. I could head to the Workshop \u2014 turn some of this scrap into usable parts.\u201D",
    ],
    choices: [
      {
        text: "Dispatch Voss to the Workshop.",
        effect: (s) => ({
          ...s,
          tutStep: 2,
          log: [
            ...s.log,
            "\u25C6 Select Voss, then click the Workshop slot.",
          ],
        }),
      },
    ],
  },
  {
    id: "tut_voss_done",
    trigger: (s) => s.tutStep === 3 && s.phase === "dispatch",
    speaker: "VOSS",
    speakerColor: C.info1,
    title: "Workshop Report",
    paras: [
      "Voss wipes his hands on a rag and reports back.",
      "\u201CRan 1 Scrap through the fabricator. Got 1 Part out of it \u2014 that's the Workshop slot. But I know these machines. Always manage to pull a spare Part from somewhere.\u201D",
      "He taps his temple. \u201CThat's my dispatch bonus: +1 Part, on top of whatever the slot gives. Keep that in mind when you're deciding who goes where.\u201D",
      "\u201CYou've still got actions left this cycle. Dispatch more cards, or hit LOG when you're ready to wrap up.\u201D",
    ],
    choices: [
      { text: "Got it. Let me continue.", effect: (s) => ({ ...s, tutStep: 4 }) },
    ],
  },
  {
    id: "tut_sync",
    trigger: (s) =>
      s.tutStep === 4 &&
      s.cycle === 1 &&
      s.phase === "dispatch" &&
      s.used === 0,
    speaker: "CHEN",
    speakerColor: C.ok1,
    title: "Supply Sync",
    paras: [
      "The station hums as the docking clamps engage. Through the viewport, you can see the supply shuttle latching onto the ring \u2014 automated, efficient, impersonal.",
      "\u201CFirst sync delivery,\u201D Chen says, checking her datapad. \u201CSupplies restocked. Corporate's watching now. From here on, every five cycles they'll audit us.\u201D",
      "\u201CDock jobs need to be done on time. Overhead needs to be paid. Miss either, and we get a strike. Three strikes...\u201D She doesn't finish the sentence.",
      "\u201CYou're cleared for all station zones now. Factions, docks, everything. Let's get to work.\u201D",
    ],
    choices: [
      {
        text: "Time to prove ourselves.",
        effect: (s) => ({
          ...s,
          tutStep: 99,
          log: [
            ...s.log,
            "\u25C6 Tutorial complete. Full station access unlocked.",
          ],
        }),
      },
    ],
  },

  // ── Game narratives (post-tutorial) ──
  {
    id: "sync1_pass",
    trigger: (s) =>
      s.tutStep >= 99 &&
      s.cycle === 6 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes === 0,
    speaker: "CORPORATE RELAY",
    speakerColor: FC.corp,
    title: "Sync Report: Satisfactory",
    paras: [
      "The comms dish crackles with a burst transmission from DS-3 Coptic at the transit L1.",
      "\u201CStation DS-4: Sync 1 audit received. Overhead current. Dock maintenance on schedule. Continue operations.\u201D",
      "Voss tosses a wrench into his toolbox. \u2018Another glowing review.\u2019",
    ],
    choices: [{ text: "Continue operations." }],
  },
  {
    id: "sync1_fail",
    trigger: (s) =>
      s.tutStep >= 99 &&
      s.cycle === 6 &&
      s.phase === "dispatch" &&
      s.used === 0 &&
      s.strikes > 0,
    speaker: "CORPORATE RELAY",
    speakerColor: C.err1,
    title: "Sync Report: Deficiency Notice",
    paras: [
      "The relay signal is flagged priority. Never a good sign.",
      "\u201CDS-4: Sync 1 audit flagged. Performance below acceptable threshold. Strike recorded.\u201D",
      "Chen pulls up the next cycle's manifest without a word.",
    ],
    choices: [{ text: "We'll do better." }],
  },
];

/** Resource-letter descriptions for the `G` atom's tooltip. */
export { RC };
