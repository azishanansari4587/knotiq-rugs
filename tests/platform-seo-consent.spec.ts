import { test, expect } from "@playwright/test";

test.describe("Platform, SEO, and Consent End-to-End Suite", () => {
  // ---------------------------------------------------------------------------
  // 1. Robots.txt Specification
  // ---------------------------------------------------------------------------
  test("1. robots.txt is accessible and disallows administrative directories", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toMatch(/user-agent/i);
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /api/");
  });

  // ---------------------------------------------------------------------------
  // 2. Sitemap.xml Specification
  // ---------------------------------------------------------------------------
  test("2. sitemap.xml returns valid XML containing storefront URLs", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("<urlset");
    expect(body).toContain("<loc>");
    expect(body).toContain("/rugs");
  });

  // ---------------------------------------------------------------------------
  // 3. Custom 404 Not Found Page
  // ---------------------------------------------------------------------------
  test("3. Nonexistent URL renders branded 404 Atelier error view", async ({ page }) => {
    await page.goto("/non-existent-luxury-loom-404");
    
    // Page renders custom not-found
    const notFoundText = page.locator("text=/404|Page Not Found|Looking for something/i");
    await expect(notFoundText.first()).toBeVisible({ timeout: 8000 });

    // Link back to home or catalog exists
    const returnHome = page.locator("a[href='/'], a[href*='/rugs']").first();
    await expect(returnHome).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 4. Consent Banner (Consent Mode v2) & Persistence
  // ---------------------------------------------------------------------------
  test("4. Cookie consent banner displays on fresh visit, persists choice, and does not repeat", async ({ page, context }) => {
    // Clear cookies
    await context.clearCookies();

    await page.goto("/");

    // Verify modal appears
    const consentDialog = page.locator("dialog, [role='dialog']").filter({ hasText: /privacy|cookie/i });
    await expect(consentDialog.first()).toBeVisible({ timeout: 10000 });

    const acceptBtn = page.getByRole("button", { name: /Accept all/i });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();

    // Dialog should disappear
    await expect(consentDialog.first()).not.toBeVisible();

    // Reload page — should NOT display banner again
    await page.reload();
    await expect(consentDialog.first()).not.toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 5. Stock Release Cron Security
  // ---------------------------------------------------------------------------
  test("5. Cron stock release endpoint enforces authorization secret", async ({ request }) => {
    // Attempt without bearer token
    const unauthorized = await request.get("/api/cron/release-stock");
    expect([401, 403]).toContain(unauthorized.status());

    // Attempt with valid dev secret configured in .env.local
    const authorized = await request.get("/api/cron/release-stock", {
      headers: {
        Authorization: "Bearer test_cron_secret_e7bf93a52c09d311fa89",
      },
    });
    expect(authorized.status()).toBe(200);
    const result = await authorized.json();
    expect(result).toHaveProperty("success", true);
  });
});
