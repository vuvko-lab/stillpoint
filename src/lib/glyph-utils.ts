import { FACTION_META, type FactionKey } from "../components/atoms/icons";

export type InfParsed = { faction: FactionKey; mode: "gain" | "spend" };

/** Parse an influence glyph code like "corp+" or "local-" → faction + mode. */
export function parseInf(code: string): InfParsed | null {
  if (!code.endsWith("+") && !code.endsWith("-")) return null;
  const faction = code.slice(0, -1) as FactionKey;
  if (!(faction in FACTION_META)) return null;
  return { faction, mode: code.endsWith("+") ? "gain" : "spend" };
}
