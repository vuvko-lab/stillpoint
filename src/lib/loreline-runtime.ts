/**
 * Thin wrapper around the loreline runtime. Parses the `.lor` source once
 * (via Vite's `?raw` import) and caches the resulting `Script` so every
 * beat playthrough just spins up a fresh interpreter against the same AST.
 */

import { Loreline, type Script } from "loreline";

import storyText from "../narrative/story.lor?raw";

let cachedScript: Script | null = null;

export function loadScript(): Script {
  if (!cachedScript) {
    const parsed = Loreline.parse(storyText, "story.lor");
    if (!parsed) throw new Error("Loreline parse returned null for story.lor");
    cachedScript = parsed;
  }
  return cachedScript;
}

/** Beat names pulled from the Loreline source. Used by the dev beat picker. */
export function listBeats(): string[] {
  const re = /^beat\s+([A-Za-z_][A-Za-z0-9_]*)/gm;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(storyText)) !== null) out.push(m[1]);
  return out;
}
