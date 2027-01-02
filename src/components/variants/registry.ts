/** Every variant by element, in the order they are shown. */

import type { ComponentType } from "react";
import { AuditorIntent } from "./AuditorIntent";
import { AuditorNotice } from "./AuditorNotice";
import { AuditorNow, type AuditorVariantProps } from "./AuditorNow";
import { AuditorTimeline } from "./AuditorTimeline";
import { GoalBar } from "./GoalBar";
import { GoalCountdown } from "./GoalCountdown";
import { GoalNow, type GoalVariantProps } from "./GoalNow";
import { GoalSentence } from "./GoalSentence";
import type { KitId } from "./kits";
import { MarketManifest } from "./MarketManifest";
import { MarketNow, type MarketVariantProps } from "./MarketNow";
import { MarketReleased } from "./MarketReleased";
import { MarketTabs } from "./MarketTabs";
import { MiniCardShelf } from "./MiniCardShelf";
import { SlotBay } from "./SlotBay";
import { SlotBayRepair } from "./SlotBayRepair";
import type { SlotVariantProps } from "./slot-look";
import { SlotNow } from "./SlotNow";
import { SlotSocket } from "./SlotSocket";
import { SlotTicket } from "./SlotTicket";
import { ZoneBuilding } from "./ZoneBuilding";
import { ZoneNow, type ZoneVariantProps } from "./ZoneNow";
import { ZoneSignboard } from "./ZoneSignboard";
import { ZoneSpine } from "./ZoneSpine";

interface Variant<P> {
  name: string;
  /** What it does differently, in a line. */
  note: string;
  view: ComponentType<P>;
}

const variants = <P,>() => <K extends string>(all: Record<K, Variant<P>>) => all;

export const SLOTS = variants<SlotVariantProps>()({
  now: { name: "Current", note: "Cost on the left, pay on the right, name below.", view: SlotNow },
  ticket: { name: "Ticket", note: "Reads left to right as pay this, get that. The name sits on top.", view: SlotTicket },
  bay: { name: "Card bay", note: "Card-shaped, so it asks for a card, and then shows its art.", view: SlotBay },
  bayrepair: { name: "Bay with repair", note: "The card bay, with the repair bonus beside the reward.", view: SlotBayRepair },
  socket: { name: "Socket", note: "A round port on the map. The pay is the big thing, the cost hangs off the rim.", view: SlotSocket },
});

export const ZONE_BLOCKS = variants<ZoneVariantProps>()({
  now: { name: "Current", note: "A framed box with the name in the corner.", view: ZoneNow },
  spine: { name: "Spine", note: "A solid colored spine with a big icon. For factions it fills up with influence.", view: ZoneSpine },
  sign: { name: "Signboard", note: "No box. A sign with a pole, standing on the moon.", view: ZoneSignboard },
  building: { name: "Building", note: "Each zone is its own building, known by its roof.", view: ZoneBuilding },
});

export const MARKETS = variants<MarketVariantProps>()({
  now: { name: "Current", note: "Name and price, no effects.", view: MarketNow },
  released: { name: "Released game", note: "The mini cards from the released game: type, zones and both effects.", view: MarketReleased },
  shelf: { name: "Mini cards", note: "The real card, small, with its art. What you can afford is lit.", view: MiniCardShelf },
  tabs: { name: "Card tabs", note: "Tabs in a stack, like a hand of cards, each with its first effect.", view: MarketTabs },
  manifest: { name: "Manifest", note: "A cargo list in columns. Dense, and easy to compare.", view: MarketManifest },
});

export const AUDITORS = variants<AuditorVariantProps>()({
  now: { name: "Current", note: "A portrait and one line of text.", view: AuditorNow },
  intent: { name: "Next move", note: "Hale as an opponent: what they hit next, and how soon.", view: AuditorIntent },
  timeline: { name: "Calendar", note: "The cycles in a row, with Hale on the one that hurts.", view: AuditorTimeline },
  notice: { name: "Paper notice", note: "A paper notice pinned to the zone it will close.", view: AuditorNotice },
});

export const GOALS = variants<GoalVariantProps>()({
  now: { name: "Current", note: "The ship fills in, with the count under it.", view: GoalNow },
  sentence: { name: "One order", note: "Two big numbers: repairs to go and cycles left.", view: GoalSentence },
  bar: { name: "Repair bar", note: "One bar with a mark for where you should be this cycle.", view: GoalBar },
  countdown: { name: "Launch clock", note: "The ship inside a launch clock that runs out.", view: GoalCountdown },
});

export interface BoardMixChoice {
  kit: KitId;
  slot: keyof typeof SLOTS;
  zone: keyof typeof ZONE_BLOCKS;
  market: keyof typeof MARKETS;
  auditor: keyof typeof AUDITORS;
  goal: keyof typeof GOALS;
}

/** Combinations worth seeing first. */
export const MIXES: Record<string, { name: string; choice: BoardMixChoice }> = {
  now: { name: "Current", choice: { kit: "now", slot: "now", zone: "now", market: "now", auditor: "now", goal: "now" } },
  hangar: { name: "A. Hangar", choice: { kit: "plate", slot: "ticket", zone: "spine", market: "shelf", auditor: "intent", goal: "sentence" } },
  survey: { name: "B. Survey map", choice: { kit: "draft", slot: "socket", zone: "sign", market: "manifest", auditor: "timeline", goal: "countdown" } },
  toybox: { name: "C. Model station", choice: { kit: "capsule", slot: "bay", zone: "building", market: "tabs", auditor: "notice", goal: "bar" } },
  spinebay: { name: "D. Spine with bays", choice: { kit: "plate", slot: "bayrepair", zone: "spine", market: "shelf", auditor: "intent", goal: "sentence" } },
};
