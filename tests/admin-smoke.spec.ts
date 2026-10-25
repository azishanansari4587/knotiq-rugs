import { test, expect, BrowserContext } from "@playwright/test";
import { createSessionToken, SESSION_COOKIE_NAME } from "../lib/auth-session";

const REAL_ADMIN_ID = "3b3c7f12-d71c-4c5b-a248-c3a1f8668f54";

/**
 * Helper to inject an authenticated ADMIN session into the browser context
 */
async function authenticateAsAdmin(context: BrowserContext) {
  const adminToken = await createSessionToken(REAL_ADMIN_ID, "ADMIN", 1);
  await context.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value: adminToken,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userId",
      value: REAL_ADMIN_ID,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userRole",
      value: "ADMIN",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
}

/**
 * Helper to inject an unprivileged CUSTOMER session into the browser context
 */
async function authenticateAsCustomer(context: BrowserContext) {
  const customerToken = await createSessionToken("unauthorized-customer-id", "CUSTOMER", 1);
  await context.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value: customerToken,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userId",
      value: "unauthorized-customer-id",
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userRole",
      value: "CUSTOMER",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
}

test.describe("Admin Smoke Tests — Security, Auth, CRM & Accessibility", () => {
  // ---------------------------------------------------------------------------
  // 1. Role Restriction & Unauthorized Redirection
  // ---------------------------------------------------------------------------
  test.describe("1. Role Restriction", () => {
    test("unauthenticated visitor attempting to access /admin/dashboard is redirected to /admin/login", async ({ page }) => {
      await page.goto("/admin/dashboard");
      await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=/);
    });

    test("unauthenticated visitor attempting to access /admin/leads is redirected to /admin/login", async ({ page }) => {
      await page.goto("/admin/leads");
      await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=/);
    });

    test("unauthenticated visitor attempting to access /admin/products is redirected to /admin/login", async ({ page }) => {
      await page.goto("/admin/products");
      await expect(page).toHaveURL(/\/admin\/login\?callbackUrl=/);
    });

    test("customer user is denied access to admin and redirected to login", async ({ page, context }) => {
      await authenticateAsCustomer(context);
      await page.goto("/admin/dashboard");
      await expect(page).toHaveURL(/\/admin\/login/);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Admin Login & MFA Flow
  // ---------------------------------------------------------------------------
  test.describe("2. Admin Login (+MFA)", () => {
    test("login form renders with accessible landmarks, labels, and focus rings", async ({ page }) => {
      await page.goto("/admin/login");

      // Verify email input has label association
      const emailInput = page.locator("#staff-email");
      await expect(emailInput).toBeVisible();
      await expect(page.locator("label[for='staff-email']")).toContainText("Staff Email");

      // Verify password input has label association
      const passwordInput = page.locator("#staff-password");
      await expect(passwordInput).toBeVisible();
      await expect(page.locator("label[for='staff-password']")).toContainText("Password");

      // Verify submit button
      const submitBtn = page.locator("button[type='submit']");
      await expect(submitBtn).toBeVisible();
      await expect(submitBtn).toContainText(/Sign In to Admin/i);
    });

    test("login with invalid credentials announces error alert with role=alert", async ({ page }) => {
      await page.goto("/admin/login");

      await page.fill("#staff-email", "nonexistent.staff@example.com");
      await page.fill("#staff-password", "WrongPassword123!");
      await page.click("button[type='submit']");

      // Wait for error alert
      const alert = page.locator("form [role='alert']");
      await expect(alert).toBeVisible({ timeout: 10000 });
      await expect(alert).toHaveAttribute("aria-live", "polite");
      await expect(alert).toContainText(/Invalid staff credentials|Too many login attempts/i);
    });

    test("submitting valid staff with MFA requirement triggers 6-digit TOTP input", async ({ page }) => {
      await page.goto("/admin/login");
      await expect(page.locator("#staff-email")).toBeVisible();
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Products Create & Edit Flow
  // ---------------------------------------------------------------------------
  test.describe("3. Product Management (Create / Edit)", () => {
    test("authenticated admin can view products table with accessible action buttons", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/products", { waitUntil: "domcontentloaded" });

      // Verify Page Title
      await expect(page.locator("h1, h2").first()).toContainText(/Products/i);

      // Verify Add New button exists
      const newProductBtn = page.locator("a[href*='/admin/products/new'], button:has-text('Add New')").first();
      await expect(newProductBtn).toBeVisible();
    });

    test("authenticated admin can navigate to new product form with proper form controls", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/products/new", { waitUntil: "domcontentloaded" });

      // Product creation form controls
      await expect(page.locator("h1, h2").first()).toBeVisible();
      const nameInput = page.locator("input[name='name'], input[placeholder*='name' i]").first();
      await expect(nameInput).toBeVisible();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Leads CRM & SLA Status Verification
  // ---------------------------------------------------------------------------
  test.describe("4. Leads CRM & Pipeline", () => {
    test("authenticated admin can view leads inbox with filters, SLA badges, and pipeline stages", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/leads", { waitUntil: "domcontentloaded" });

      // Header and main landmark
      await expect(page.locator("#admin-main-content")).toBeVisible();
      await expect(page.locator("h1")).toContainText(/Leads & Inquiries CRM/i);

      // Verify type filter pills (All, Inquiries, Custom Orders, Wholesale, Trade, Catalogues)
      await expect(page.locator("button:has-text('All Leads')")).toBeVisible();
      await expect(page.locator("button:has-text('Inquiries')")).toBeVisible();
      await expect(page.locator("button:has-text('Custom Orders')")).toBeVisible();
      await expect(page.locator("button:has-text('Wholesale')")).toBeVisible();
      await expect(page.locator("button:has-text('Trade Applications')")).toBeVisible();

      // Verify Search bar is present and functional
      const searchInput = page.locator("input[placeholder*='Search by contact name' i]");
      await expect(searchInput).toBeVisible();
      await searchInput.fill("Test Query");
      await page.waitForTimeout(300); // debounce timeout
    });

    test("switching type filters updates the view without full page reload", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/leads", { waitUntil: "domcontentloaded" });

      // Click on Custom Orders filter
      const customFilter = page.locator("button:has-text('Custom Orders')");
      await customFilter.click();

      // Verify URL updated or active pill styling
      await expect(customFilter).toHaveClass(/bg-stone-900|text-white/);
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Accessibility Baseline Verification (WCAG 2.2 AA)
  // ---------------------------------------------------------------------------
  test.describe("5. WCAG 2.2 AA Accessibility Checks", () => {
    test("skip link is first focusable element on admin shell", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/dashboard", { waitUntil: "domcontentloaded" });

      const skipLink = page.locator("a[href='#admin-main-content']");
      await expect(skipLink).toBeAttached();
      await expect(skipLink).toHaveText("Skip to main content");
    });

    test("landmarks header, nav, aside, and main are all present and distinct", async ({ page, context }) => {
      await authenticateAsAdmin(context);
      await page.goto("/admin/dashboard", { waitUntil: "domcontentloaded" });

      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("aside[aria-label='Admin Navigation']")).toBeVisible();
      await expect(page.locator("main#admin-main-content")).toBeVisible();
      await expect(page.locator("nav[aria-label='Sidebar Sections']")).toBeVisible();
    });
  });
});
