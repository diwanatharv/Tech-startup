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

test("header links the three calculators and marks the current one", async ({
  page,
}) => {
  await page.goto("/truck-load-calculator");
  await page.waitForLoadState("networkidle");
  const nav = page.getByRole("navigation", { name: "Calculators" });
  await expect(nav.getByRole("link", { name: "Container" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Pallet" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Truck" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("renders on the light lavender ground with no theme toggle", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('header button[aria-label*="theme"]')).toHaveCount(0);
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(bg).toBe("rgb(244, 241, 250)");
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
