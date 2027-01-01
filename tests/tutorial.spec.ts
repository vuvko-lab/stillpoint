/**
 * End-to-end tutorial walkthrough: the scripted first cycle, its sync
 * report, and the hand-over to free play.
 */

import { expect, test } from "@playwright/test";
import {
  acceptNarrative,
  clickBanner,
  dispatchCard,
  playTutorialToSync,
  playTutorialToVoss,
  readNumber,
  startTutorial,
  waitForPhase,
} from "./helpers";

test.describe("tutorial walkthrough", () => {
  test("welcome mail renders on load", async ({ page }) => {
    await startTutorial(page);
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "tut_email_welcome",
    );
  });

  test("closing the welcome mail deals the first hand", async ({ page }) => {
    await startTutorial(page);
    await acceptNarrative(page, /Better get started/);
    await waitForPhase(page, "dispatch");
    await expect(page.getByText(/This is your hand\./)).toBeVisible();
    for (const id of ["voss", "chen", "vol1"]) {
      await expect(page.getByTestId(`card-${id}`)).toBeVisible();
    }
  });

  test("Voss to the Bargain Bin: cost paid, dispatch bonus applied", async ({ page }) => {
    await playTutorialToVoss(page);
    const money = page.getByTestId("res-money");
    const parts = page.getByTestId("res-parts");
    const moneyBefore = await readNumber(money);
    const partsBefore = await readNumber(parts);

    await dispatchCard(page, "voss", "market-1");

    await expect(money).toHaveAttribute("data-value", String(moneyBefore - 2));
    await expect.poll(() => readNumber(parts)).toBeGreaterThan(partsBefore);
  });

  // The hand area used to sit, invisible, over the sync footer at laptop
  // sizes, so real clicks on Next never landed.
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
  ]) {
    test(`can be finished with a mouse at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize(viewport);
      await playTutorialToSync(page);

      const next = page.getByTestId("sync-next");
      await next.click();
      await expect(next).toBeDisabled();
      await page.locator('[data-testid^="sync-reward-"]').first().click();
      await next.click();
      await next.click();
      await expect(next).toHaveText("Continue");
      await next.click();

      await acceptNarrative(page, /Let's see the dock zone/);
      await clickBanner(page, /Here you can dispatch cards to make progress/);
      await waitForPhase(page, "dispatch");
      await expect(page.getByTestId("cycle-phase")).toHaveAttribute("data-cycle", "1");
      await page.getByTestId("card-voss").click();
      await expect(page.getByTestId("card-voss")).toHaveAttribute("data-card-selected", "true");
    });
  }
});
