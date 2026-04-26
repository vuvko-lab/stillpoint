/**
 * Full tutorial walkthrough with structured tracing. Sets
 * `window.__TUTORIAL_DEBUG__ = true` before page load so the in-app
 * tracer (`tutDebug`) emits `[tut] …` console events for every
 * advance_tut, banner click, useTutorial tick, etc. Captures the
 * console stream and after-each-step game-state snapshots and prints a
 * single chronological trace at the end.
 *
 * Run with: `npx playwright test tutorial-debug.spec.ts -x` (or
 * `--reporter=list`) and read stdout.
 */

import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";

interface TraceEntry {
  at: number;
  kind: "log" | "state";
  text: string;
  data?: unknown;
}

const LOG_RE = /^\[tut\] /;

async function snapshotState(
  page: Page,
  trace: TraceEntry[],
  label: string,
): Promise<void> {
  const data = await page.evaluate(() => {
    const get = (window as unknown as { __GAME_STATE__?: () => unknown })
      .__GAME_STATE__;
    if (!get) return null;
    const s = get() as Record<string, unknown> & {
      hand: { id: string }[];
      deck: { id: string }[];
      discard: { id: string }[];
    };
    return {
      cycle: s.cycle,
      phase: s.phase,
      tutStep: s.tutStep,
      used: s.used,
      energy: s.energy,
      handIds: s.hand.map((c) => c.id),
      deckLen: s.deck.length,
      discardLen: s.discard.length,
      tutorialDeckTop: s.tutorialDeckTop,
    };
  });
  trace.push({ at: Date.now(), kind: "state", text: label, data });
}

function printTrace(trace: TraceEntry[]): void {
  const t0 = trace[0]?.at ?? 0;
  const lines = trace.map((e) => {
    const dt = String(e.at - t0).padStart(5, " ");
    if (e.kind === "log") return `+${dt}ms  ${e.text}`;
    return `+${dt}ms  ◇ ${e.text} ${JSON.stringify(e.data)}`;
  });
  // eslint-disable-next-line no-console
  console.log("\n──── tutorial trace ────\n" + lines.join("\n") + "\n────\n");
}

test("tutorial walkthrough — full trace", async ({ page }) => {
  test.setTimeout(120_000);

  // Enable the in-app tracer before any module loads.
  await page.addInitScript(() => {
    (window as unknown as { __TUTORIAL_DEBUG__: boolean }).__TUTORIAL_DEBUG__ =
      true;
    // Also wipe the autosave so the run starts clean.
    try {
      localStorage.removeItem("ds4-stillpoint-save:story");
      localStorage.removeItem("ds4-stillpoint-save:survival");
    } catch {
      /* ignore */
    }
  });

  const trace: TraceEntry[] = [];
  page.on("console", (msg: ConsoleMessage) => {
    const text = msg.text();
    if (!LOG_RE.test(text) && msg.type() !== "error") return;
    trace.push({ at: Date.now(), kind: "log", text: `[${msg.type()}] ${text}` });
  });
  page.on("pageerror", (err) => {
    trace.push({ at: Date.now(), kind: "log", text: `[pageerror] ${err.message}` });
  });

  try {
    await page.goto("/");
    await page
      .getByRole("button", { name: "Tutorial", exact: true })
      .waitFor({ state: "visible", timeout: 10_000 });
    await snapshotState(page, trace, "before-start");
    await page.getByRole("button", { name: "Tutorial", exact: true }).click();

    // ── tut_email_welcome ─────────────────────────────────────────────
    await page
      .getByRole("button", { name: /Better get started/ })
      .waitFor({ state: "visible", timeout: 10_000 });
    await snapshotState(page, trace, "email-shown");
    await page.getByRole("button", { name: /Better get started/ }).click();

    // Wait for hand to be drawn into dispatch phase.
    await expect
      .poll(
        async () => await page.getByTestId("cycle-phase").getAttribute("data-phase"),
        { timeout: 5_000 },
      )
      .toBe("dispatch");
    await snapshotState(page, trace, "hand-drawn");

    // ── step 1 banner: hand-zone — click "Got it" ─────────────────────
    // The TutorialBanner caption pill is clickable when advanceTo is set.
    await page.waitForTimeout(400);
    await page.getByText(/This is your hand\./).click();
    await snapshotState(page, trace, "after-step1-click");

    // ── tut_chen_voss_greet ──────────────────────────────────────────
    await page
      .getByRole("button", { name: /Let's continue the tour/ })
      .waitFor({ state: "visible", timeout: 5_000 });
    await snapshotState(page, trace, "greet-shown");
    await page.getByRole("button", { name: /Let's continue the tour/ }).click();
    await snapshotState(page, trace, "after-greet");

    // ── step 3: dispatch Settlement Volunteer to slot-market-0 ───────
    await page.waitForTimeout(400);
    const vol = page.getByTestId("card-vol1");
    await vol.waitFor({ state: "visible", timeout: 5_000 });
    await vol.click();
    await snapshotState(page, trace, "after-vol-select");
    await page.getByTestId("slot-market-0").click();
    await snapshotState(page, trace, "after-vol-dispatch");

    // ── step 4 banner: header-energy ─────────────────────────────────
    await page.waitForTimeout(400);
    await page
      .getByText(/Each dispatch drains energy/)
      .click({ timeout: 3_000 });
    await snapshotState(page, trace, "after-step4-click");

    // ── step 5 banner: header-resources ──────────────────────────────
    await page.waitForTimeout(200);
    await page
      .getByText(/These are your resources/)
      .click({ timeout: 3_000 });
    await snapshotState(page, trace, "after-step5-click");

    // ── tut_chen_voss_planning ───────────────────────────────────────
    await page
      .getByRole("button", { name: /Show me the controls/ })
      .waitFor({ state: "visible", timeout: 5_000 });
    await snapshotState(page, trace, "planning-shown");
    await page.getByRole("button", { name: /Show me the controls/ }).click();
    await snapshotState(page, trace, "after-planning");

    // — At this point the user reports the bug: hand cleared, phase
    // reverted to "tutorial". Snapshot generously and stop the run.
    await page.waitForTimeout(500);
    await snapshotState(page, trace, "post-planning-settle-1");
    await page.waitForTimeout(500);
    await snapshotState(page, trace, "post-planning-settle-2");

    // ── step 7: dispatch Voss to slot-market-1 ──────────────────────
    const voss = page.getByTestId("card-voss");
    await voss.click({ timeout: 3_000 });
    await snapshotState(page, trace, "after-voss-select");
    await page.getByTestId("slot-market-1").click({ timeout: 3_000 });
    await snapshotState(page, trace, "after-voss-dispatch");
  } finally {
    printTrace(trace);
  }
});
