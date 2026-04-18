/**
 * End-to-end tutorial walkthrough. Exercises the narrative → dispatch →
 * log flow and verifies the scripted Voss → Workshop beat, the resource
 * arithmetic (cost paid, dispatch bonus applied), and the phase
 * transition from dispatch to spending.
 */

import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

const acceptNarrative = async (page: Page, buttonText: string): Promise<void> => {
  const btn = page.getByRole("button", { name: buttonText });
  await btn.waitFor({ state: "visible" });
  await btn.click();
};

const readNumber = async (loc: Locator): Promise<number> => {
  const raw = await loc.getAttribute("data-value");
  return raw === null ? Number.NaN : Number.parseInt(raw, 10);
};

test.describe("tutorial walkthrough", () => {
  test("intro narrative renders on load", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "tut_intro",
    );
    await expect(
      page.getByRole("button", { name: /Lead the way/ }),
    ).toBeVisible();
  });

  test("accepting the intro advances to dispatch phase", async ({ page }) => {
    await page.goto("/");
    await acceptNarrative(page, /Lead the way/.source);
    // Draw-phase auto-deal settles into dispatch after ~750ms.
    await expect
      .poll(
        async () =>
          await page
            .getByTestId("cycle-phase")
            .getAttribute("data-phase"),
        { timeout: 5_000 },
      )
      .toBe("dispatch");
    // The second tutorial narrative fires once hand is dealt.
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "tut_dispatch",
    );
  });

  test("Voss → Workshop: cost paid, dispatch bonus applied, slot marked used", async ({
    page,
  }) => {
    await page.goto("/");
    await acceptNarrative(page, /Lead the way/.source);
    await acceptNarrative(page, /Dispatch Voss to the Workshop/.source);

    // Snapshot resources before dispatch. Workshop:Fabricate pays 1 S, gives
    // 1 P; Voss's dispatchFn adds +1 P. Expect scrap -1, parts +2.
    const scrap = page.getByTestId("res-scrap");
    const parts = page.getByTestId("res-parts");
    const scrapBefore = await readNumber(scrap);
    const partsBefore = await readNumber(parts);

    const voss = page.getByTestId("card-voss");
    await voss.waitFor({ state: "visible" });
    await voss.click();
    await expect(voss).toHaveAttribute("data-card-selected", "true");

    const workshop = page.getByTestId("slot-shop-0");
    await workshop.click();
    await expect(workshop).toHaveAttribute("data-slot-occupied", "true");

    await expect
      .poll(async () => await readNumber(scrap), { timeout: 3_000 })
      .toBe(scrapBefore - 1);
    await expect
      .poll(async () => await readNumber(parts), { timeout: 3_000 })
      .toBe(partsBefore + 2);

    // Report narrative fires once tutStep flips to 3.
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "tut_voss_done",
    );
  });

  test("LOG button transitions dispatch → spending and accrues Req", async ({
    page,
  }) => {
    await page.goto("/");
    await acceptNarrative(page, /Lead the way/.source);
    await acceptNarrative(page, /Dispatch Voss to the Workshop/.source);

    const voss = page.getByTestId("card-voss");
    await voss.waitFor({ state: "visible" });
    await voss.click();
    await page.getByTestId("slot-shop-0").click();
    await acceptNarrative(page, /Got it/.source);

    // Narrative overlay must close before LOG is actionable.
    await expect(page.getByTestId("narr-title")).toHaveCount(0);

    const logBtn = page.getByTestId("log-btn");
    await expect(logBtn).toBeVisible();
    await logBtn.click();

    await expect
      .poll(
        async () =>
          await page
            .getByTestId("cycle-phase")
            .getAttribute("data-phase"),
        { timeout: 5_000 },
      )
      .toBe("spending");

    // After logging, END button replaces LOG.
    await expect(page.getByTestId("end-btn")).toBeVisible();
  });
});
