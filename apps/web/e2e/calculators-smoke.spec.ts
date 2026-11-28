import { test, expect } from "@playwright/test";

/**
 * Phase 6 QA smoke. Every calculator and SEO landing page loads with a
 * sensible document title; mobile + desktop viewports share the suite via
 * the project names in `playwright.config.ts`.
 */

const ROUTES: Array<{ path: string; title: RegExp }> = [
  { path: "/", title: /Loadplot/i },
  { path: "/container-load-calculator", title: /Container Load/i },
  { path: "/pallet-calculator", title: /Pallet Calculator/i },
  { path: "/truck-load-calculator", title: /Truck Load/i },
  { path: "/pallet-configuration-calculator", title: /Pallet Configuration/i },
  { path: "/pallet-loading-calculator", title: /Pallet Loading/i },
  { path: "/how-many-pallets-fit-in-a-53-ft-trailer", title: /53 ft trailer/i },
  { path: "/how-many-pallets-fit-in-a-40ft-container", title: /40 ft container/i },
];

for (const r of ROUTES) {
  test(`route ${r.path} renders`, async ({ page }) => {
    const resp = await page.goto(r.path);
    expect(resp?.status()).toBeLessThan(400);
    await expect(page).toHaveTitle(r.title);
  });
}

test("header Calculators menu lists the three calculators", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const button = page
    .locator("header")
    .getByRole("button", { name: /Calculators/i });
  await expect(button).toBeVisible();
  await button.click();
  const menu = page.locator('[role="menu"]');
  await expect(menu).toBeVisible({ timeout: 5_000 });
  await expect(menu).toContainText("Container");
  await expect(menu).toContainText("Truck");
  await expect(menu).toContainText("Pallet");
});

test("theme toggle flips data-theme on <html> without reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const toggle = page.locator('header button[aria-label*="theme"]');
  await expect(toggle).toBeVisible();
  // Starts in light → first click goes dark.
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // Click again → back to light.
  await toggle.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
});

test("pallet calculator renders the QA A4 result (40 boxes / pallet)", async ({
  page,
}) => {
  await page.goto("/pallet-calculator");
  // The form seeds default values; wait for the Boxes / pallet stat.
  const stat = page
    .locator("div")
    .filter({ hasText: /^Boxes \/ pallet$/ })
    .locator("..");
  await expect(stat).toContainText("40", { timeout: 10_000 });
});
