/**
 * Shared Playwright helpers. Both modes open with a story panel, so the
 * start helpers return once the game is ready for input.
 */

import { expect, type Locator, type Page } from "@playwright/test";

export const acceptNarrative = async (
  page: Page,
  buttonText: string | RegExp,
): Promise<void> => {
  const btn = page.getByRole("button", { name: buttonText });
  await btn.click({ timeout: 10_000 });
};

export const readNumber = async (loc: Locator): Promise<number> => {
  const raw = await loc.getAttribute("data-value");
  return raw === null ? Number.NaN : Number.parseInt(raw, 10);
};

export const waitForPhase = async (
  page: Page,
  phase: "draw" | "dispatch" | "spending" | "tutorial" | "sync",
): Promise<void> => {
  await expect(page.getByTestId("cycle-phase")).toHaveAttribute(
    "data-phase",
    phase,
    { timeout: 10_000 },
  );
};

const startFromMenu = async (page: Page, button: string): Promise<void> => {
  await page.goto("/");
  await page
    .getByRole("button", { name: button, exact: true })
    .click({ timeout: 10_000 });
};

/** Start the tutorial; stops with the welcome mail on screen. */
export const startTutorial = (page: Page): Promise<void> =>
  startFromMenu(page, "Tutorial");

/** Start a survival run and close its briefing, ready to dispatch. */
export const startSurvival = async (page: Page): Promise<void> => {
  await startFromMenu(page, "Survival Mode");
  await acceptNarrative(page, /Let's get to work/);
  await waitForPhase(page, "dispatch");
  await expect(page.getByTestId("narr-title")).toHaveCount(0);
};

export const dispatchCard = async (
  page: Page,
  cardId: string,
  slot: string,
): Promise<void> => {
  const card = page.getByTestId(`card-${cardId}`);
  await card.click();
  await expect(card).toHaveAttribute("data-card-selected", "true");
  await page.getByTestId(`slot-${slot}`).click();
  await expect(page.getByTestId(`slot-${slot}`)).toHaveAttribute(
    "data-slot-occupied",
    "true",
  );
};

/** Click a tutorial banner, matched by its text, to advance past it. */
export const clickBanner = (page: Page, text: RegExp): Promise<void> =>
  page.getByText(text).click({ timeout: 10_000 });

/** Play the tutorial from the menu up to Voss's scripted dispatch. */
export const playTutorialToVoss = async (page: Page): Promise<void> => {
  await startTutorial(page);
  await acceptNarrative(page, /Better get started/);
  await waitForPhase(page, "dispatch");
  await clickBanner(page, /This is your hand\./);
  await acceptNarrative(page, /Let's continue the tour/);
  await dispatchCard(page, "vol1", "market-0");
  await clickBanner(page, /Each dispatch drains energy/);
  await clickBanner(page, /These are your resources/);
  await acceptNarrative(page, /Show me the controls/);
};

/** Play the tutorial from the menu to its opening sync report. */
export const playTutorialToSync = async (page: Page): Promise<void> => {
  await playTutorialToVoss(page);
  await dispatchCard(page, "voss", "market-1");
  await dispatchCard(page, "chen", "connect-0");
  await page.getByTestId("dispatch-decline").click();
  await clickBanner(page, /You don't have energy left/);
  await page.getByTestId("log-btn").click();
  await clickBanner(page, /Here are all the rewards generated/);
  await clickBanner(page, /Spend Requisition on opportunities/);
  await page.getByTestId("end-btn").click();
  await acceptNarrative(page, /Look at the report/);
  await waitForPhase(page, "sync");
};
