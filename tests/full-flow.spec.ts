import { expect, test } from "@playwright/test";
import { startStoryMode } from "./helpers";

test("full flow: loading → menu → story mode → game", async ({ page }) => {
  // Navigate to the app
  await page.goto("/");

  // Wait for loading screen spinner
  const loadingScreen = page.locator("text=DS-4 STILLPOINT").first();
  await expect(loadingScreen).toBeVisible({ timeout: 1000 });

  // Wait for it to fade and disappear
  await page.waitForTimeout(700);

  // Menu screen should show with Story Mode button
  const storyModeBtn = page.getByRole("button", { name: /Story Mode/i });
  await expect(storyModeBtn).toBeVisible();

  // Click Story Mode
  await storyModeBtn.click();

  // Should transition to game screen
  const headerBar = page.getByTestId("cycle-phase");
  await expect(headerBar).toBeVisible({ timeout: 2000 });

  // Intro narrative should appear
  const narrativeTitle = page.getByTestId("narr-title");
  await expect(narrativeTitle).toBeVisible({ timeout: 2000 });
});

test("hamburger menu in game → click Back to Game closes menu", async ({ page }) => {
  await startStoryMode(page);

  // Wait for game to load
  const headerBar = page.getByTestId("cycle-phase");
  await expect(headerBar).toBeVisible({ timeout: 2000 });

  // Click hamburger menu button
  const menuBtn = page.getByTestId("menu-btn");
  await expect(menuBtn).toBeVisible();
  await menuBtn.click();

  // Menu overlay should appear with Back to Game button
  const backBtn = page.getByRole("button", { name: /Back to Game/i });
  await expect(backBtn).toBeVisible({ timeout: 500 });

  // Click "Back to Game"
  await backBtn.click();

  // Menu should close (Back button disappears)
  await expect(backBtn).toHaveCount(0, { timeout: 1000 });

  // Game screen still visible
  await expect(headerBar).toBeVisible();
});

test("About panel shows version and commit", async ({ page }) => {
  await page.goto("/");

  // Wait for menu to appear
  const storyModeBtn = page.getByRole("button", { name: /Story Mode/i });
  await expect(storyModeBtn).toBeVisible({ timeout: 1000 });

  // Click About button
  const aboutBtn = page.getByRole("button", { name: /About/i });
  await aboutBtn.click();

  // About panel should show
  const aboutTitle = page.getByText("About").first();
  await expect(aboutTitle).toBeVisible();

  // Check that version text exists
  const versionText = page.getByText(/Version:/);
  await expect(versionText).toBeVisible();

  // Check that commit text exists
  const commitText = page.getByText(/Commit:/);
  await expect(commitText).toBeVisible();
});

test("survival mode: starts at cycle 1 dispatch phase, no tutorial", async ({ page }) => {
  await page.goto("/");

  // Wait for menu to appear
  const survivalBtn = page.getByRole("button", { name: /Survival Mode/i });
  await expect(survivalBtn).toBeVisible({ timeout: 1000 });

  // Click Survival Mode
  await survivalBtn.click();

  // Should transition to game screen
  const cycleReadout = page.getByTestId("cycle-phase");
  await expect(cycleReadout).toBeVisible({ timeout: 2000 });

  // Verify cycle is 1 and phase is dispatch
  await expect(cycleReadout).toHaveAttribute("data-cycle", "1");
  await expect(cycleReadout).toHaveAttribute("data-phase", "dispatch");

  // No tutorial narrative should appear (tutStep=99, narrative only fires in story mode)
  const narrativeTitle = page.getByTestId("narr-title");
  await expect(narrativeTitle).toHaveCount(0);

  // Survival mode should start with 0 resources
  await expect(page.getByTestId("res-scrap")).toHaveAttribute("data-value", "0");
  await expect(page.getByTestId("res-parts")).toHaveAttribute("data-value", "0");
  await expect(page.getByTestId("res-tech")).toHaveAttribute("data-value", "0");
  await expect(page.getByTestId("res-money")).toHaveAttribute("data-value", "0");
});

test("hamburger icon toggles menu open and closed", async ({ page }) => {
  await startStoryMode(page);

  const menuBtn = page.getByTestId("menu-btn");
  const backBtn = page.getByRole("button", { name: /Back to Game/i });

  // Menu should not be visible initially
  await expect(backBtn).toHaveCount(0);

  // First click opens the menu
  await menuBtn.click();
  await expect(backBtn).toBeVisible({ timeout: 500 });

  // Second click closes the menu (toggle)
  await menuBtn.click();
  await expect(backBtn).toHaveCount(0, { timeout: 500 });

  // Third click opens again
  await menuBtn.click();
  await expect(backBtn).toBeVisible({ timeout: 500 });
});

test("clicking Story Mode in overlay closes menu and transitions game mode", async ({ page }) => {
  await startStoryMode(page);

  const menuBtn = page.getByTestId("menu-btn");
  const cycleReadout = page.getByTestId("cycle-phase");

  // Start in story mode, open menu
  await menuBtn.click();
  await page.getByRole("button", { name: /Back to Game/i }).waitFor({ state: "visible" });

  // Click Story Mode button from overlay
  await page.getByRole("button", { name: /Story Mode/i }).click();

  // Game should reset to story mode (cycle 0)
  await expect(cycleReadout).toHaveAttribute("data-cycle", "0", { timeout: 2000 });

  // Tutorial narrative should appear
  const narrativeTitle = page.getByTestId("narr-title");
  await expect(narrativeTitle).toBeVisible({ timeout: 2000 });
});
