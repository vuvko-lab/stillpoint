/**
 * Smoke test: the dev knot picker must remain clickable while the
 * narrative panel is open — the panel's dim overlay previously sat
 * above it and swallowed clicks.
 */

import { expect, test } from "@playwright/test";
import { startStoryMode } from "./helpers";

test.describe("dev knot picker", () => {
  test("reachable on top of the narrative dim overlay", async ({ page }) => {
    await startStoryMode(page);

    // tut_intro auto-fires on load → dim overlay is present
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "tut_intro",
    );

    const toggle = page.getByTestId("dev-knot-toggle");
    await expect(toggle).toBeVisible();

    // A real click (not .dispatchEvent) — if the dim overlay is on top,
    // Playwright's actionability check fails and this throws.
    await toggle.click();

    // Clicking a different knot should swap the panel's content.
    await page.getByTestId("dev-knot-sync1_pass").click();
    await expect(page.getByTestId("narr-title")).toHaveAttribute(
      "data-narr-id",
      "sync1_pass",
    );
  });
});
