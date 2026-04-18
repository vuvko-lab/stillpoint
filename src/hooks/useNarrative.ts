/**
 * Narrative state machine driven by an Ink story. Scans
 * [../narrative/triggers.ts](../narrative/triggers.ts) on every game-state
 * change, jumps the `Story` to the first unseen matching knot, drains its
 * output into a `Narrative` DTO, and posts it to the UI store. Choice
 * picks drain remaining output, fire tagged `# effect:` / `# ui:`
 * handlers, and close the panel.
 *
 * The `Narrative` / `NarrativeChoice` DTOs are the contract with
 * [../components/organisms/NarrativePanel.tsx](../components/organisms/NarrativePanel.tsx),
 * which is agnostic to the story source.
 */

import { useCallback, useEffect, useRef } from "react";
import type { Story } from "inkjs/engine/Story";
import { loadStory } from "../lib/ink-runtime";
import type { Narrative, NarrativeChoice } from "../lib/types";
import { narrativeEffects } from "../narrative/effects";
import { narrativeUiEffects } from "../narrative/ui-effects";
import { NARRATIVE_TRIGGERS } from "../narrative/triggers";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";

export interface NarrativeActions {
  onChoice: (narrative: Narrative, choice: NarrativeChoice, idx: number) => void;
  resetSeen: () => void;
  previewKnot: (knot: string) => void;
}

interface PendingChoice {
  knotId: string;
  inkIdx: number;
  effectTags: string[];
  uiTags: string[];
}

const HEADER_TAGS = new Set(["speaker", "speakerColor", "title"]);

interface ParsedKnot {
  narrative: Narrative;
  choiceTags: PendingChoice[];
}

function parseTag(tag: string): { key: string; value: string } | null {
  const colon = tag.indexOf(":");
  if (colon === -1) return null;
  return {
    key: tag.slice(0, colon).trim(),
    value: tag.slice(colon + 1).trim(),
  };
}

function advanceToKnot(story: Story, knot: string): ParsedKnot {
  story.ChoosePathString(knot);

  const paras: string[] = [];
  let speaker: string | undefined;
  let speakerColor: string | undefined;
  let title = "";

  while (story.canContinue) {
    story.Continue();
    const line = (story.currentText ?? "").trim();
    const tags = story.currentTags ?? [];
    for (const raw of tags) {
      const parsed = parseTag(raw);
      if (!parsed) continue;
      const { key, value } = parsed;
      if (!HEADER_TAGS.has(key)) continue;
      if (key === "speaker") speaker = value;
      else if (key === "speakerColor") speakerColor = value;
      else if (key === "title") title = value;
    }
    if (line.length) paras.push(line);
  }

  const inkChoices = story.currentChoices ?? [];
  const choices: NarrativeChoice[] = [];
  const choiceTags: PendingChoice[] = [];
  inkChoices.forEach((ch, i) => {
    choices.push({ text: ch.text ?? "" });
    choiceTags.push({ knotId: knot, inkIdx: i, effectTags: [], uiTags: [] });
  });

  const narrative: Narrative = {
    id: knot,
    trigger: () => false, // unused — triggers live in NARRATIVE_TRIGGERS now
    title,
    paras,
    choices,
  };
  if (speaker) narrative.speaker = speaker;
  if (speakerColor)
    narrative.speakerColor = speakerColor as Narrative["speakerColor"];

  return { narrative, choiceTags };
}

export function useNarrative(): NarrativeActions {
  const state = useGameStore((x) => x.state);
  const setS = useGameStore((x) => x.apply);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);

  const storyRef = useRef<Story | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const pendingChoicesRef = useRef<PendingChoice[]>([]);

  const getStory = useCallback((): Story => {
    if (!storyRef.current) storyRef.current = loadStory();
    return storyRef.current;
  }, []);

  useEffect(() => {
    if (narrative) return;
    for (const t of NARRATIVE_TRIGGERS) {
      if (seenRef.current.has(t.knot)) continue;
      if (!t.trigger(state)) continue;
      const story = getStory();
      const { narrative: narr, choiceTags } = advanceToKnot(story, t.knot);
      pendingChoicesRef.current = choiceTags;
      setNarrative(narr);
      seenRef.current.add(t.knot);
      break;
    }
  }, [state, narrative, setNarrative, getStory]);

  const onChoice = useCallback(
    (narr: Narrative, _choice: NarrativeChoice, idx: number) => {
      const story = getStory();
      const pending = pendingChoicesRef.current[idx];
      if (pending) {
        story.ChooseChoiceIndex(pending.inkIdx);
        const effectTags: string[] = [];
        const uiTags: string[] = [];
        while (story.canContinue) {
          story.Continue();
          const tags = story.currentTags ?? [];
          for (const raw of tags) {
            const parsed = parseTag(raw);
            if (!parsed) continue;
            if (parsed.key === "effect") effectTags.push(parsed.value);
            else if (parsed.key === "ui") uiTags.push(parsed.value);
          }
        }
        for (const name of effectTags) {
          const fn = narrativeEffects[name];
          if (fn) setS(fn);
          else console.warn(`[narrative] Unknown # effect: ${name}`);
        }
        for (const name of uiTags) {
          const fn = narrativeUiEffects[name];
          if (fn) fn({ setTutHighlight });
          else console.warn(`[narrative] Unknown # ui: ${name}`);
        }
      }
      pendingChoicesRef.current = [];
      setNarrative(null);
      void narr;
    },
    [getStory, setS, setNarrative, setTutHighlight],
  );

  const resetSeen = useCallback(() => {
    seenRef.current = new Set();
    storyRef.current = loadStory();
    pendingChoicesRef.current = [];
  }, []);

  const previewKnot = useCallback(
    (knot: string) => {
      const story = getStory();
      const { narrative: narr, choiceTags } = advanceToKnot(story, knot);
      pendingChoicesRef.current = choiceTags;
      setNarrative(narr);
    },
    [getStory, setNarrative],
  );

  return { onChoice, resetSeen, previewKnot };
}
