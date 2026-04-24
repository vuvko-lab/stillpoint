/**
 * Developer analytics — in-memory event log for playtesting.
 * Call `window.__analytics.dump()` in the browser console to print a report.
 * Only active in development builds (import.meta.env.DEV).
 */

export type AnalyticsEvent =
  | { kind: "dispatched"; cycle: number; card: string; cardId: string; zone: string; slot: string }
  | { kind: "logged"; cycle: number; card: string; cardId: string }
  | { kind: "market_bought"; cycle: number; card: string; cardId: string; rc: number }
  | { kind: "market_discarded"; cycle: number; card: string; cardId: string }
  | { kind: "hand_discarded"; cycle: number; card: string; cardId: string }
  | { kind: "burned"; cycle: number; card: string; cardId: string; source: "dispatch" | "log" | "effect" }
  | { kind: "game_over"; mode: string; cycles: number; cause: "strikes" | "cycle_limit" };

const events: AnalyticsEvent[] = [];

export function track(event: AnalyticsEvent): void {
  if (!import.meta.env.DEV) return;
  events.push(event);
}

function dump(): void {
  if (events.length === 0) {
    console.log("[analytics] No events recorded.");
    return;
  }

  const byKind = (kind: AnalyticsEvent["kind"]) => events.filter((e) => e.kind === kind);

  console.group("[analytics] Playtest Report");

  const dispatched = byKind("dispatched") as Extract<AnalyticsEvent, { kind: "dispatched" }>[];
  if (dispatched.length) {
    const counts: Record<string, number> = {};
    for (const e of dispatched) counts[e.card] = (counts[e.card] ?? 0) + 1;
    console.group(`Dispatched (${dispatched.length} total)`);
    Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(`  ${n}: ${c}×`));
    console.groupEnd();
  }

  const logged = byKind("logged") as Extract<AnalyticsEvent, { kind: "logged" }>[];
  if (logged.length) {
    const counts: Record<string, number> = {};
    for (const e of logged) counts[e.card] = (counts[e.card] ?? 0) + 1;
    console.group(`Logged (${logged.length} total)`);
    Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(`  ${n}: ${c}×`));
    console.groupEnd();
  }

  const bought = byKind("market_bought") as Extract<AnalyticsEvent, { kind: "market_bought" }>[];
  if (bought.length) {
    console.group(`Market bought (${bought.length} total)`);
    bought.forEach((e) => console.log(`  cycle ${e.cycle}  ${e.card} (${e.rc}R)`));
    console.groupEnd();
  }

  const mktDiscard = byKind("market_discarded") as Extract<AnalyticsEvent, { kind: "market_discarded" }>[];
  if (mktDiscard.length) {
    const counts: Record<string, number> = {};
    for (const e of mktDiscard) counts[e.card] = (counts[e.card] ?? 0) + 1;
    console.group(`Market cycled away (${mktDiscard.length} total)`);
    Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(`  ${n}: ${c}×`));
    console.groupEnd();
  }

  const handDiscard = byKind("hand_discarded") as Extract<AnalyticsEvent, { kind: "hand_discarded" }>[];
  if (handDiscard.length) {
    const counts: Record<string, number> = {};
    for (const e of handDiscard) counts[e.card] = (counts[e.card] ?? 0) + 1;
    console.group(`Hand discarded intentionally (${handDiscard.length} total)`);
    Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(`  ${n}: ${c}×`));
    console.groupEnd();
  }

  const burned = byKind("burned") as Extract<AnalyticsEvent, { kind: "burned" }>[];
  if (burned.length) {
    const counts: Record<string, number> = {};
    for (const e of burned) counts[e.card] = (counts[e.card] ?? 0) + 1;
    console.group(`Burned from collection (${burned.length} total)`);
    Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(`  ${n}: ${c}×`));
    console.groupEnd();
  }

  const gameOver = byKind("game_over") as Extract<AnalyticsEvent, { kind: "game_over" }>[];
  if (gameOver.length) {
    const last = gameOver[gameOver.length - 1];
    console.log(`Game over — mode: ${last.mode}, cycles survived: ${last.cycles}, cause: ${last.cause}`);
  }

  console.log("Raw events:", events);
  console.groupEnd();
}

function reset(): void {
  events.length = 0;
  console.log("[analytics] Events cleared.");
}

function download(): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalEvents: events.length,
    events,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `stillpoint-analytics-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

declare global {
  interface Window {
    __analytics?: {
      dump: typeof dump;
      reset: typeof reset;
      download: typeof download;
      events: typeof events;
    };
  }
}

if (import.meta.env.DEV && typeof window !== "undefined") {
  window.__analytics = { dump, reset, download, events };
}
