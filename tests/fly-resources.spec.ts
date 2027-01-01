/**
 * Flying resource particles: short-lived nodes in a layer over the page.
 * They clean themselves up, so count them as they are added.
 */

import { expect, test, type Page } from "@playwright/test";
import { dispatchCard, startSurvival } from "./helpers";

const countParticles = async (page: Page): Promise<() => Promise<number>> => {
  await page.evaluate(() => {
    const w = window as unknown as { __flies: number };
    w.__flies = 0;
    new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n instanceof HTMLElement && n.dataset.flyResource) w.__flies++;
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
  return () =>
    page.evaluate(() => (window as unknown as { __flies: number }).__flies);
};

test("a dispatch that earns resources sends particles to the header, then cleans up", async ({ page }) => {
  await startSurvival(page);
  const flies = await countParticles(page);
  await dispatchCard(page, "voss", "market-0"); // Browse: +3 Credits, Voss: +1 Part
  await expect.poll(flies).toBeGreaterThan(0);
  await expect(page.locator("[data-fly-resource]")).toHaveCount(0);
});
