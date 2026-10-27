import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { createHash } from "crypto";

const prisma = new PrismaClient();

function hashOtp(otp: string): string {
  return createHash("sha256").update(otp.trim()).digest("hex");
}

test.describe("Complete Auth Suite (Mobile-First, Verification, Recovery)", () => {
  const testEmail = `qa.atelier.${Date.now()}@example.com`;
  const initialPassword = "P@ssword123Luxury!";
  const newPassword = "UpdatedSecure#2026!";

  test.afterAll(async () => {
    // Clean up test data
    try {
      await prisma.verificationToken.deleteMany({
        where: { identifier: testEmail },
      });
      await prisma.user.deleteMany({
        where: { email: testEmail },
      });
    } catch (e) {
      console.warn("Cleanup warning:", e);
    } finally {
      await prisma.$disconnect();
    }
  });

  test("1. Auth Pages have Zero Horizontal Overflow at 320px and 375px", async ({ page }) => {
    const authRoutes = [
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/password-reset-success",
      "/verify-email?email=test%40example.com",
      "/unauthorized",
      "/trade/login",
    ];

    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 750 });
      for (const route of authRoutes) {
        await page.goto(route, { waitUntil: "domcontentloaded", timeout: 35000 });
        await page.waitForTimeout(300);

        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
          const clientWidth = doc.clientWidth;
          return scrollWidth - clientWidth;
        });

        expect(
          overflow,
          `Expected route ${route} to have zero horizontal scroll at ${width}px`
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test("2. Full Customer Lifecycle: Register -> Verify -> Login -> Forgot -> Reset -> Login", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    // --- STEP A: REGISTER ---
    await page.goto("/register", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Create Atelier Account");

    await page.fill('input[name="firstName"]', "Eleanor");
    await page.fill('input[name="lastName"]', "Vane");
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', initialPassword);

    // Terms agreement
    await page.check('input[type="checkbox"]');

    // Submit registration
    await page.click('button[type="submit"]');

    // Should redirect to /verify-email?email=...
    await page.waitForURL((url) => url.pathname.includes("/verify-email"), { timeout: 15000 });
    await expect(page.locator("h1")).toContainText("Verify Your Email");

    // --- STEP B: WRONG OTP VERIFICATION ---
    // Inject custom wrong OTP to test error feedback
    const otpInputs = page.locator('input[inputmode="numeric"]');
    await otpInputs.first().fill("9");
    await otpInputs.nth(1).fill("9");
    await otpInputs.nth(2).fill("9");
    await otpInputs.nth(3).fill("9");
    await otpInputs.nth(4).fill("9");
    await otpInputs.nth(5).fill("9");

    await page.click('button[type="submit"]');
    await expect(page.locator('[role="alert"]')).toBeVisible({ timeout: 10000 });

    // --- STEP C: GET ACTUAL OTP FROM DB & VERIFY ---
    // In dev/test, find the user's verification token in DB or set a known token
    const testOtp = "782341";
    const hashed = hashOtp(testOtp);
    await prisma.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: testEmail,
          token: hashed,
        },
      },
      update: {
        token: hashed,
        expires: new Date(Date.now() + 10 * 60 * 1000),
      },
      create: {
        identifier: testEmail,
        token: hashed,
        expires: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // Fill valid OTP
    for (let i = 0; i < 6; i++) {
      await otpInputs.nth(i).fill(testOtp[i]);
    }
    await page.click('button[type="submit"]');

    // Should redirect to profile or sign in after success
    await page.waitForURL((url) => url.pathname.includes("/profile") || url.pathname.includes("/login"), { timeout: 15000 });

    // --- STEP D: LOGIN WITH INITIAL CREDENTIALS ---
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', initialPassword);
    await page.click('button[type="submit"]');

    await page.waitForURL((url) => url.pathname.includes("/profile") || url.pathname === "/", { timeout: 15000 });

    // --- STEP E: FORGOT PASSWORD FLOW ---
    await page.goto("/forgot-password", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Forgot Password");

    await page.fill('input[name="email"]', testEmail);
    await page.click('button[type="submit"]');

    // Enumeration-safe confirmation appears
    await expect(page.locator("text=Reset instructions sent")).toBeVisible({ timeout: 10000 });

    // Click "Enter Reset Code"
    await page.click('button:has-text("Enter Reset Code")');
    await page.waitForURL((url) => url.pathname.includes("/reset-password"), { timeout: 10000 });

    // --- STEP F: RESET PASSWORD ---
    const resetOtp = "543219";
    const resetHashed = hashOtp(resetOtp);
    await prisma.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: testEmail,
          token: resetHashed,
        },
      },
      update: {
        token: resetHashed,
        expires: new Date(Date.now() + 10 * 60 * 1000),
      },
      create: {
        identifier: testEmail,
        token: resetHashed,
        expires: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const resetOtpInputs = page.locator('input[inputmode="numeric"]');
    for (let i = 0; i < 6; i++) {
      await resetOtpInputs.nth(i).fill(resetOtp[i]);
    }

    await page.fill('input[name="newPassword"]', newPassword);
    await page.fill('input[name="confirmPassword"]', newPassword);

    await page.click('button[type="submit"]');

    // Should redirect to /password-reset-success
    await page.waitForURL((url) => url.pathname.includes("/password-reset-success"), { timeout: 15000 });
    await expect(page.locator("h1")).toContainText("Password Updated");

    // Click "Sign In to Your Account"
    await page.click('a:has-text("Sign In to Your Account")');
    await page.waitForURL((url) => url.pathname.includes("/login"), { timeout: 10000 });

    // --- STEP G: LOGIN WITH NEW PASSWORD ---
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', newPassword);
    await page.click('button[type="submit"]');

    await page.waitForURL((url) => url.pathname.includes("/profile") || url.pathname === "/", { timeout: 15000 });
  });
});
