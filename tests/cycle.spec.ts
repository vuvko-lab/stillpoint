/**
 * Cycle mechanics in survival mode: logging, market buys, the turn to the
 * next cycle, optional dispatch effects and the market refresh.
 */

import { expect, test } from "@playwright/test";
import {
  dispatchCard,
  playTutorialToVoss,
  readNumber,
  startSurvival,
  startTutorial,
  waitForPhase,
} from "./helpers";

test.describe("spending phase + cycle turnover", () => {
  test("LOG moves dispatch to spending and offers END", async ({ page }) => {
    await startSurvival(page);
    await page.getByTestId("log-btn").click();
    await waitForPhase(page, "spending");
    await expect(page.getByTestId("end-btn")).toBeVisible();
  });

  test("buying Supply Req costs 2 Req and adds a card", async ({ page }) => {
    await startSurvival(page);
    await page.getByTestId("log-btn").click();
    await waitForPhase(page, "spending");

    const reserve = page.locator('button[data-testid="market-card-reserve"]');
    await expect(reserve).toBeEnabled();
    const probe = () =>
      page.evaluate(() => {
        const s = (
          window as unknown as {
            __GAME_STATE__: () => { req: number; collection: unknown[] };
          }
        ).__GAME_STATE__();
        return { req: s.req, owned: s.collection.length };
      });
    const before = await probe();
    await reserve.click();
    await expect.poll(probe).toEqual({ req: before.req - 2, owned: before.owned + 1 });
  });

  test("END advances the cycle and returns the crew", async ({ page }) => {
    await startSurvival(page);
    await dispatchCard(page, "voss", "market-0");
    await page.getByTestId("log-btn").click();
    await waitForPhase(page, "spending");
    await page.getByRole("button", { name: "✕" }).click();
    await page.getByTestId("end-btn").click();

    await expect(page.getByTestId("cycle-phase")).toHaveAttribute("data-cycle", "2");
    await waitForPhase(page, "dispatch");
    await expect(page.getByTestId("slot-market-0")).not.toHaveAttribute(
      "data-slot-occupied",
      "true",
    );
    const voss = page.getByTestId("card-voss");
    await voss.click();
    await expect(voss).toHaveAttribute("data-card-selected", "true");
  });
});

test("declining Chen's optional dispatch leaves money untouched", async ({ page }) => {
  // The tutorial, because a survival run opens without the 2 credits that
  // Chen's optional draw costs, and then no choice is offered.
  await playTutorialToVoss(page);
  await dispatchCard(page, "voss", "market-1");
  await expect(page.getByText(/Pick Chen, then dispatch/)).toBeVisible();
  const money = page.getByTestId("res-money");
  const before = await readNumber(money);

  await dispatchCard(page, "chen", "connect-0");
  const modal = page.getByTestId("dispatch-modal");
  await expect(modal).toHaveAttribute("data-dispatch-card", "chen");
  await page.getByTestId("dispatch-decline").click();
  await expect(modal).toHaveCount(0);
  await expect(money).toHaveAttribute("data-value", String(before));
});

test("Field Research lets the player swap a market card", async ({ page }) => {
  await startSurvival(page);
  await dispatchCard(page, "chen", "explore-0");
  const selector = page.getByTestId("market-cycle-selector");
  const options = selector.locator('[data-testid^="card-"]');
  await expect(options).toHaveCount(4);
  const marketIds = () =>
    page.evaluate(() =>
      (
        window as unknown as {
          __GAME_STATE__: () => { market: { id: string }[] };
        }
      )
        .__GAME_STATE__()
        .market.map((c) => c.id),
    );
  const before = await marketIds();
  await options.first().click();
  await expect(selector).toHaveCount(0);
  const after = await marketIds();
  expect(after).toHaveLength(4);
  expect(after.slice(0, 3)).toEqual(before.slice(1));
});

test("each resource readout exposes a numeric data-value", async ({ page }) => {
  await startTutorial(page);
  for (const id of ["res-scrap", "res-parts", "res-tech", "res-money"]) {
    expect(await readNumber(page.getByTestId(id))).toBeGreaterThanOrEqual(0);
  }
});
