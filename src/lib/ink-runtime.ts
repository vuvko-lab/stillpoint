/**
 * Tiny wrapper around inkjs — compiles the `.ink` source once via Vite's
 * `?raw` import and caches the resulting JSON so subsequent `loadStory`
 * calls (e.g. after a restart) just re-instantiate a fresh `Story`.
 */

import { Compiler } from "inkjs/compiler/Compiler";
import { Story } from "inkjs/engine/Story";

import storyText from "../narrative/story.ink?raw";

let compiledJson: string | null = null;

export function loadStory(): Story {
  if (!compiledJson) {
    const json = new Compiler(storyText).Compile().ToJson();
    if (!json) throw new Error("Ink compile produced empty JSON.");
    compiledJson = json;
  }
  return new Story(compiledJson);
}

/** Knot names pulled from the Ink source. Used by the dev knot picker. */
export function listKnots(): string[] {
  const re = /^===\s*([A-Za-z_][A-Za-z0-9_]*)\s*===/gm;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(storyText)) !== null) out.push(m[1]);
  return out;
}
