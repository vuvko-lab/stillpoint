/**
 * Shared Playwright helpers. `acceptNarrative` accepts a right-panel
 * narrative choice by its (regex-compatible) button text; `readNumber`
 * parses a resource counter's `data-value`.
 */

import type { Locator, Page } from "@playwright/test";

export const acceptNarrative = async (
  page: Page,
  buttonText: string,
): Promise<void> => {
  const btn = page.getByRole("button", { name: buttonText });
  await btn.waitFor({ state: "visible" });
  await btn.click();
};

export const readNumber = async (loc: Locator): Promise<number> => {
  const raw = await loc.getAttribute("data-value");
  return raw === null ? Number.NaN : Number.parseInt(raw, 10);
};

export const waitForPhase = async (
  page: Page,
  phase: "draw" | "dispatch" | "spending" | "tutorial",
  timeout = 5_000,
): Promise<void> => {
  const { expect } = await import("@playwright/test");
  await expect
    .poll(
      async () =>
        await page.getByTestId("cycle-phase").getAttribute("data-phase"),
      { timeout },
    )
    .toBe(phase);
};

export const startStoryMode = async (page: Page): Promise<void> => {
  await page.goto("/");
  // Wait for loading screen to resolve and menu to appear
  await page
    .getByRole("button", { name: "Story Mode" })
    .waitFor({ state: "visible", timeout: 5_000 });
  await page.getByRole("button", { name: "Story Mode" }).click();
};

/**
 * Drive the tutorial from goto through the Voss → Workshop placement and
 * close both scripted narratives. Leaves the game in `dispatch` phase of
 * cycle 0 with `used=1` and the tut_voss_done narrative dismissed.
 */
export const completeTutorialPlacement = async (page: Page): Promise<void> => {
  await startStoryMode(page);
  await acceptNarrative(page, /Lead the way/.source);
  await acceptNarrative(page, /Dispatch Voss to the Workshop/.source);
  const voss = page.getByTestId("card-voss");
  await voss.waitFor({ state: "visible" });
  await voss.click();
  await page.getByTestId("slot-shop-0").click();
  await acceptNarrative(page, /Got it/.source);
};
