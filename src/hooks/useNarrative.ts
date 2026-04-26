/**
 * Narrative state machine driven by a Loreline script. Scans
 * [../narrative/triggers.ts](../narrative/triggers.ts) on every game-state
 * change, starts a fresh `Loreline.play` at the matching beat, buffers its
 * dialogue output, and surfaces a `Narrative` DTO to the UI store at the
 * first choice point. Choice picks resume the paused interpreter — which
 * then executes the chosen branch's host-function calls (effects + ui) and
 * runs to `-> .`.
 *
 * The `Narrative` / `NarrativeChoice` DTOs are the contract with
 * [../components/organisms/NarrativePanel.tsx](../components/organisms/NarrativePanel.tsx),
 * which is source-agnostic.
 */

import { useCallback, useEffect, useRef } from "react";
import { Loreline, type Interpreter, type Script } from "loreline";
import { loadScript } from "../lib/loreline-runtime";
import type { HexColor } from "../lib/colors";
import type { Narrative, NarrativeChoice } from "../lib/types";
import { buildNarrativeEffects } from "../narrative/effects";
import { buildNarrativeUiEffects } from "../narrative/ui-effects";
import { NARRATIVE_TRIGGERS } from "../narrative/triggers";
import { useGameStore } from "../stores/game-store";
import { useUIStore } from "../stores/ui-store";

export interface NarrativeActions {
  onChoice: (narrative: Narrative, choice: NarrativeChoice, idx: number) => void;
  resetSeen: () => void;
  previewKnot: (knot: string) => void;
}

interface Buffer {
  title: string;
  speaker?: string;
  speakerColor?: HexColor;
  paras: string[];
}

function freshBuffer(): Buffer {
  return { title: "", paras: [] };
}

interface UseNarrativeOpts {
  /**
   * Run the trigger sweep that fires queued beats from
   * `NARRATIVE_TRIGGERS` on every state change. Set to `false` for
   * read-only consumers (e.g. ConfigPanel needs `previewKnot` without
   * spawning a second trigger evaluator that would re-fire beats from
   * a fresh `seenRef`).
   */
  runTriggers?: boolean;
}

export function useNarrative(opts: UseNarrativeOpts = {}): NarrativeActions {
  const runTriggers = opts.runTriggers ?? true;
  const state = useGameStore((x) => x.state);
  const apply = useGameStore((x) => x.apply);
  const narrative = useUIStore((x) => x.narrative);
  const setNarrative = useUIStore((x) => x.setNarrative);
  const setTutHighlight = useUIStore((x) => x.setTutHighlight);

  const scriptRef = useRef<Script | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const bufferRef = useRef<Buffer>(freshBuffer());
  const selectRef = useRef<((i: number) => void) | null>(null);
  const activeBeatRef = useRef<string | null>(null);

  const getScript = useCallback((): Script => {
    if (!scriptRef.current) scriptRef.current = loadScript();
    return scriptRef.current;
  }, []);

  const fireBeat = useCallback(
    (beat: string) => {
      bufferRef.current = freshBuffer();
      selectRef.current = null;
      activeBeatRef.current = beat;

      const functions: Record<string, (...args: unknown[]) => unknown> = {
        title: (...args: unknown[]) => {
          bufferRef.current.title = String(args[0] ?? "");
        },
        ...buildNarrativeEffects(apply),
        ...buildNarrativeUiEffects({ setTutHighlight }),
      };

      Loreline.play(
        getScript(),
        (interp: Interpreter, character, text, _tags, cb) => {
          if (character && !bufferRef.current.speaker) {
            const name = interp.getCharacterField(character, "name");
            const color = interp.getCharacterField(character, "color");
            if (typeof name === "string") bufferRef.current.speaker = name;
            if (typeof color === "string")
              bufferRef.current.speakerColor = color as HexColor;
          }
          if (text.length) bufferRef.current.paras.push(text);
          cb();
        },
        (_interp, options, cb) => {
          selectRef.current = cb;
          const buf = bufferRef.current;
          const narr: Narrative = {
            id: beat,
            trigger: () => false,
            title: buf.title,
            paras: [...buf.paras],
            choices: options.map((o) => ({ text: o.text })),
          };
          if (buf.speaker) narr.speaker = buf.speaker;
          if (buf.speakerColor) narr.speakerColor = buf.speakerColor;
          setNarrative(narr);
        },
        () => {
          // Beat ran to completion — typically after a choice resumes.
          selectRef.current = null;
          activeBeatRef.current = null;
        },
        beat,
        { functions },
      );
    },
    [apply, getScript, setNarrative, setTutHighlight],
  );

  useEffect(() => {
    if (!runTriggers) return;
    if (narrative) return;
    for (const t of NARRATIVE_TRIGGERS) {
      if (seenRef.current.has(t.knot)) continue;
      if (!t.trigger(state)) continue;
      if (typeof window !== "undefined" && window.__TUTORIAL_DEBUG__) {
        // eslint-disable-next-line no-console
        console.log("[tut] trigger.fire", {
          beat: t.knot,
          tutStep: state.tutStep,
          phase: state.phase,
          cycle: state.cycle,
        });
      }
      seenRef.current.add(t.knot);
      fireBeat(t.knot);
      break;
    }
  }, [runTriggers, state, narrative, fireBeat]);

  const onChoice = useCallback(
    (_narr: Narrative, _choice: NarrativeChoice, idx: number) => {
      const sel = selectRef.current;
      selectRef.current = null;
      setNarrative(null);
      if (sel) sel(idx);
    },
    [setNarrative],
  );

  const resetSeen = useCallback(() => {
    seenRef.current = new Set();
    selectRef.current = null;
    activeBeatRef.current = null;
    bufferRef.current = freshBuffer();
  }, []);

  const previewKnot = useCallback((beat: string) => fireBeat(beat), [fireBeat]);

  return { onChoice, resetSeen, previewKnot };
}
