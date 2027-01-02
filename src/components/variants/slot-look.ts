/** Colours shared by the slot variants, so only their shapes differ. */

import { GATE_RED } from "./GateBadge";
import { tint } from "./kits";
import type { SlotSample } from "./sample";

export interface SlotVariantProps {
  slot: SlotSample;
  /** Zone id, for the icon and gate. */
  zone: string;
  color: string;
}

export const COST_TINT = "rgba(232,148,74,0.2)";

export function slotEdge({ status }: SlotSample, color: string): string {
  if (status === "gated") return `2px dotted ${GATE_RED}`;
  if (status === "closed") return `2px solid ${tint(GATE_RED, 55)}`;
  if (status === "target") return `2px solid ${color}`;
  return `2px solid ${tint(color, status === "taken" ? 60 : 32)}`;
}

export const slotGlow = ({ status }: SlotSample, color: string): string =>
  status === "target" ? `0 0 16px ${tint(color, 55)}` : "none";

export const HATCH = `repeating-linear-gradient(135deg, ${tint(GATE_RED, 34)} 0 6px, transparent 6px 12px)`;

export const slotLabel = ({ name, status, takenBy, gate }: SlotSample): string =>
  ({
    open: name,
    target: `${name}, the selected card fits`,
    taken: `${name}, taken by ${takenBy?.name}`,
    gated: `${name}, needs ${gate} influence`,
    closed: `${name}, closed by Hale`,
  })[status];
