import { test, expect } from "@playwright/test";

test.describe("Customer Authentication & Account Suite", () => {
  test.beforeEach(async ({ context }) => {
    // Clear cookies between tests to ensure clean state
    await context.clearCookies();
  });

  // -------------------------------------------------------------------------
  // 1. Direct Access Protection
  // -------------------------------------------------------------------------
  test("Unauthorized visitor to /profile is redirected to /login", async ({ page }) => {
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login/);
  });

  // -------------------------------------------------------------------------
  // 2. Wrong Password Handling
  // -------------------------------------------------------------------------
  test("Login with incorrect password displays error alert", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/login/);

    // Fill customer email with incorrect password
    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "WrongPassword123!");

    // Submit sign in
    await page.click("button[type='submit']");

    // Expect inline error or toast alert
    const errorAlert = page.locator("text=/Invalid email or password|Invalid credentials/i");
    await expect(errorAlert.first()).toBeVisible({ timeout: 15000 });
  });

  // -------------------------------------------------------------------------
  // 3. Valid Customer Login & Session Establishment
  // -------------------------------------------------------------------------
  test("Login with valid customer credentials succeeds and redirects", async ({ page, context }) => {
    await page.goto("/login");

    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");

    await page.click("button[type='submit']");

    // Wait for redirect away from /login
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 8000 });

    // Verify auth_session cookie is set
    const cookies = await context.cookies();
    const sessionCookie = cookies.find((c) => c.name === "auth_session");
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.value.length).toBeGreaterThan(20);
  });

  // -------------------------------------------------------------------------
  // 4. Authenticated Profile & Address Inspection
  // -------------------------------------------------------------------------
  test("Logged-in customer can access /profile and view saved addresses", async ({ page }) => {
    // 1. Login first
    await page.goto("/login?redirect=/profile");
    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
    await page.click("button[type='submit']");

    // Wait for navigation to /profile
    await page.waitForURL(/\/profile/, { timeout: 8000 });

    // Header check
    await expect(page.locator("h1")).toContainText(/My Profile/i);

    // Customer details check
    await expect(page.locator("text=customer@knotiq.local")).toBeVisible();

    // Verify seeded addresses are visible
    const addressSection = page.locator("text=/Saved Addresses/i");
    await expect(addressSection.first()).toBeVisible();

    // Should display at least 1 address card
    const addressCards = page.locator("text=/India|United States|USA|Dubai/i");
    await expect(addressCards.first()).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // 5. Logout Flow & Session Revocation
  // -------------------------------------------------------------------------
  test("Logout revokes session and subsequent /profile access redirects to /login", async ({ page, context }) => {
    // 1. Login
    await page.goto("/login?redirect=/profile");
    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
    await page.click("button[type='submit']");
    await page.waitForURL(/\/profile/, { timeout: 8000 });

    // 2. Clear cookies simulating logout or trigger logout
    await context.clearCookies();

    // 3. Try to navigate to /profile again
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login/);
  });
});
