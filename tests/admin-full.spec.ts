import { test, expect } from "@playwright/test";

test.describe("Admin Full Feature Suite — Authentication, Navigation & Authorization", () => {
  test.describe.configure({ mode: "serial" });

  test("1. Admin logs in with seeded credentials and accesses Dashboard", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.fill("#staff-email", "admin@knotiq.local");
    await page.fill("#staff-password", "DevAdmin@2026!Secured");
    await page.click("button[type='submit']");

    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 20000 });
    await expect(page).toHaveURL(/\/admin\/dashboard/);

    // Verify main landmarks and title
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await expect(page.locator("aside[aria-label='Admin Navigation'], nav").first()).toBeVisible();
  });

  test("2. Admin navigates each primary sidebar domain without runtime errors", async ({ page }) => {
    test.setTimeout(120000);
    // Login as admin
    await page.goto("/admin/login");
    await page.fill("#staff-email", "admin@knotiq.local");
    await page.fill("#staff-password", "DevAdmin@2026!Secured");
    await page.click("button[type='submit']");
    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 20000 });

    const adminSections = [
      { path: "/admin/products", heading: /Products/i },
      { path: "/admin/categories", heading: /Categories/i },
      { path: "/admin/collections", heading: /Collections/i },
      { path: "/admin/inventory", heading: /Inventory/i },
      { path: "/admin/orders", heading: /Orders/i },
      { path: "/admin/customers", heading: /Customers/i },
      { path: "/admin/leads", heading: /Leads/i },
      { path: "/admin/subscribers", heading: /Subscribers/i },
      { path: "/admin/artisans", heading: /Artisans/i },
      { path: "/admin/projects", heading: /Projects/i },
      { path: "/admin/settings", heading: /Settings/i },
      { path: "/admin/settings/tax", heading: /Tax/i },
      { path: "/admin/blog", heading: /Blog|Posts/i },
      { path: "/admin/trade", heading: /Trade/i },
    ];

    for (const section of adminSections) {
      await page.goto(section.path, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(new RegExp(section.path));
      // Ensure no 500 error heading or crash
      const errorMsg = page.locator("text=/Internal Server Error|Application error/i");
      await expect(errorMsg).not.toBeVisible();
      // Ensure page renders content
      await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    }
  });

  test("3. Customer session is strictly denied access to /admin routes", async ({ page }) => {
    // Login as customer
    await page.goto("/login");
    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
    await page.click("button[type='submit']");
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 8000 });

    // Attempt direct access to /admin/dashboard
    await page.goto("/admin/dashboard");
    // Should be redirected to /admin/login or forbidden
    await expect(page).toHaveURL(/\/admin\/login/);

    // Attempt direct access to /admin/orders
    await page.goto("/admin/orders");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
