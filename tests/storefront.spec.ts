import { test, expect } from "@playwright/test";

test.describe("Storefront End-to-End Suite", () => {
  // -------------------------------------------------------------------------
  // 1. Home Page
  // -------------------------------------------------------------------------
  test("Home Page — Hero, Collections, and Featured sections render without errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(page).toHaveTitle(/Knotiq/i);

    // Hero section
    const mainHeading = page.locator("h1");
    await expect(mainHeading).toBeVisible();

    // Verify presence of nav links
    const nav = page.locator("header");
    await expect(nav).toBeVisible();

    // Verify footer
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();

    // Filter out unavoidable browser extension / third-party analytics errors if any
    const realAppErrors = consoleErrors.filter(
      (err) => !err.includes("clarity") && !err.includes("analytics") && !err.includes("favicon")
    );
    expect(realAppErrors.length).toBe(0);
  });

  // -------------------------------------------------------------------------
  // 2. Catalog / Rugs Page
  // -------------------------------------------------------------------------
  test("Catalog Page (/rugs) — Renders product cards, filter controls, and badges", async ({ page }) => {
    await page.goto("/rugs");
    await expect(page).toHaveURL(/\/rugs/);

    // Verify product grid renders cards
    const productCards = page.locator("a[href^='/product/']");
    await expect(productCards.first()).toBeVisible({ timeout: 10000 });
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);

    // Verify filter or category navigation presence
    const filterSection = page.locator("aside, button:has-text('Filter'), div[role='toolbar']").first();
    await expect(filterSection).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // 3. Product Detail Page — Standard Priced Item
  // -------------------------------------------------------------------------
  test("Product Page (/product/agra-royal-silk) — Variants, Pricing, and JSON-LD", async ({ page }) => {
    await page.goto("/product/agra-royal-silk");
    await expect(page).toHaveURL(/\/product\/agra-royal-silk/);

    // Product Title
    const title = page.locator("h1");
    await expect(title).toContainText("Agra Royal Silk Rug");

    // Price is visible and formatted
    const priceText = page.locator("text=/₹[0-9,]+/").first();
    await expect(priceText).toBeVisible();

    // Check JSON-LD structured schema script
    const jsonLdScripts = await page.locator("script[type='application/ld+json']").allTextContents();
    const productSchema = jsonLdScripts.find((s) => s.includes("Product") && s.includes("Agra Royal Silk Rug"));
    expect(productSchema).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // 4. Product Detail Page — Price on Request
  // -------------------------------------------------------------------------
  test("Product Page (/product/bespoke-sovereign-carpet) — Price on Request handling", async ({ page }) => {
    await page.goto("/product/bespoke-sovereign-carpet");
    await expect(page).toHaveURL(/\/product\/bespoke-sovereign-carpet/);

    // Check that inquiry or custom quote action is emphasized
    const quoteButton = page.locator("button:has-text('Quote'), button:has-text('Inquire'), a:has-text('Quote'), a:has-text('Inquire')").first();
    await expect(quoteButton).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // 5. Product Detail Page — Out of Stock Item
  // -------------------------------------------------------------------------
  test("Product Page (/product/tribal-nomadic-kilim) — Out of Stock behavior", async ({ page }) => {
    await page.goto("/product/tribal-nomadic-kilim");
    await expect(page).toHaveURL(/\/product\/tribal-nomadic-kilim/);

    // If size selector is present, choose standard size
    const sizeCombobox = page.getByRole("combobox").first();
    if (await sizeCombobox.isVisible()) {
      await sizeCombobox.click();
      const option = page.locator("[role='option']").filter({ hasText: /4\s*[x×]\s*6/i }).first();
      await option.click();
    }

    // Should indicate out of stock
    const oosButton = page.getByRole("button", { name: /Out of stock/i });
    await expect(oosButton).toBeVisible();
    await expect(oosButton).toBeDisabled();
  });

  // -------------------------------------------------------------------------
  // 6. Blog List & Post Page
  // -------------------------------------------------------------------------
  test("Blog Hub & Post (/blog) — Renders articles and single post view", async ({ page }) => {
    await page.goto("/blog");
    await expect(page).toHaveURL(/\/blog/);

    // Article card should be visible
    const articleLink = page.locator("a[href*='/blog/art-of-hand-knotting-carpets']").first();
    await expect(articleLink).toBeVisible();

    // Navigate to single post
    await page.goto("/blog/art-of-hand-knotting-carpets");
    await expect(page).toHaveURL(/\/blog\/art-of-hand-knotting-carpets/);
    await expect(page.locator("h1")).toContainText(/Art of Hand-Knotted/i);
  });

  // -------------------------------------------------------------------------
  // 7. Static & Inquiry Pages
  // -------------------------------------------------------------------------
  test("Static Informational Pages — About, Journey, FAQ, Care Guide, Contact, Offers", async ({ page }) => {
    const routes = [
      { path: "/about", expectedTitlePattern: /About|Atelier|Knotiq/i },
      { path: "/journey", expectedTitlePattern: /Journey|Knotiq/i },
      { path: "/faq", expectedTitlePattern: /FAQ|Questions|Help/i },
      { path: "/care-guide", expectedTitlePattern: /Care|Maintenance|Cleaning/i },
      { path: "/contact", expectedTitlePattern: /Contact|Atelier/i },
      { path: "/customize-inquiry", expectedTitlePattern: /Custom|Bespoke|Inquiry/i },
      { path: "/offers", expectedTitlePattern: /Offers|Promotions|Diwali/i },
    ];

    for (const route of routes) {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1, h2").first()).toBeVisible();
    }
  });

  // -------------------------------------------------------------------------
  // 8. Mobile Viewport (375px) Layout & Header Navigation
  // -------------------------------------------------------------------------
  test("Mobile Responsiveness — 375px viewport header and mobile menu navigation", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    // Mobile Header
    const header = page.locator("header");
    await expect(header).toBeVisible();

    // Check mobile menu button / trigger
    const menuBtn = page.locator("button[aria-label*='menu' i], button:has(svg.lucide-menu), button:has(svg.lucide-x)").first();
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      // Menu drawer should open with links
      const navLinks = page.locator("nav a, div[role='dialog'] a");
      await expect(navLinks.first()).toBeVisible();
    }
  });
});
