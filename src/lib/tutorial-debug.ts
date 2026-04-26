/**
 * Tiny tutorial-flow tracer. No-op unless `window.__TUTORIAL_DEBUG__` is
 * truthy (set from Playwright via addInitScript or from the browser
 * console). Centralises so call sites stay one-liners.
 */

declare global {
  interface Window {
    __TUTORIAL_DEBUG__?: boolean;
    __GAME_STATE__?: () => unknown;
  }
}

export function tutDebug(tag: string, payload?: unknown): void {
  if (typeof window === "undefined") return;
  if (!window.__TUTORIAL_DEBUG__) return;
  if (payload === undefined) {
    // eslint-disable-next-line no-console
    console.log(`[tut] ${tag}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`[tut] ${tag}`, payload);
  }
}
