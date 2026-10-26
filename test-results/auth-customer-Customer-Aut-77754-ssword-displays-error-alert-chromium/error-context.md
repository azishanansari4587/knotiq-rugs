# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-customer.spec.ts >> Customer Authentication & Account Suite >> Login with incorrect password displays error alert
- Location: tests\auth-customer.spec.ts:20:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=/Invalid email or password|Invalid credentials/i').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('text=/Invalid email or password|Invalid credentials/i').first() with timeout 5000ms
  - waiting for locator('text=/Invalid email or password|Invalid credentials/i').first()

```

```yaml
- link "Skip to main content":
  - /url: "#main-content"
- region "Notifications alt+T"
- banner:
  - paragraph: Bespoke custom sizes, palettes & architectural forms handcrafted to order
  - navigation "Main navigation":
    - link "Knotiq Rugs Knotiq Rugs":
      - /url: /
      - img "Knotiq Rugs"
      - text: Knotiq Rugs
    - link "Rugs":
      - /url: /rugs
      - text: Rugs
      - img
    - link "Collections":
      - /url: /collections
    - link "Custom Rugs":
      - /url: /customize-inquiry
    - link "Trade B2B":
      - /url: /trade
    - link "Our Story":
      - /url: /about
    - link "Contact":
      - /url: /contact
    - button "Search catalog": Search
    - link "View wishlist":
      - /url: /wishlist
    - link "Quote list (Inquire Items)":
      - /url: /cart
    - button "Sign In"
- main:
  - text: Knotiq Rugs Atelier
  - heading "Welcome Back" [level=2]
  - paragraph: Sign in to track custom inquiries and access saved rug specifications.
  - button "Sign In"
  - button "Register"
  - text: Save Rugs Across Devices • Track Inquiries • Trade Access Email Address
  - textbox "name@example.com": customer@knotiq.local
  - text: Password
  - button "Forgot password?"
  - textbox "••••••••": WrongPassword123!
  - button "Show password"
  - button "Signing in..." [disabled]
- contentinfo:
  - heading "Complimentary Shipping" [level=4]
  - paragraph: Fully insured worldwide delivery direct to your residence.
  - heading "Atelier in Bhadohi" [level=4]
  - paragraph: Master weavers preserving authentic generational looms.
  - heading "Bespoke Custom Sizing" [level=4]
  - paragraph: Any scale, shape, and palette crafted to architectural specs.
  - heading "Dubai Concierge & Trade" [level=4]
  - paragraph: Dedicated trade desk and designer sample services.
  - text: Handcrafted Atelier
  - heading "Knotiq Rugs" [level=2]
  - paragraph: Handcrafted rugs for distinguished residences and hospitality interiors worldwide. Direct from master looms in Bhadohi, India, with dedicated concierge service in Dubai.
  - paragraph:
    - strong: "Atelier:"
    - text: Bhadohi, Uttar Pradesh 221401, India
  - paragraph:
    - strong: "Concierge:"
    - text: Dubai, UAE •
    - link "info@knotiqrugs.com":
      - /url: mailto:info@knotiqrugs.com
  - link "Knotiq Rugs on Instagram":
    - /url: https://instagram.com/knotiqrugs
  - link "Knotiq Rugs on Pinterest":
    - /url: https://pinterest.com/knotiqrugs
  - link "Knotiq Rugs on LinkedIn":
    - /url: https://linkedin.com/company/knotiqrugs
  - link "Knotiq Rugs on Facebook":
    - /url: https://facebook.com/knotiqrugs
  - link "Chat with Knotiq Rugs Concierge on WhatsApp":
    - /url: https://wa.me/971582549695
  - button "The Collection"
  - list:
    - listitem:
      - link "All Handcrafted Rugs":
        - /url: /rugs
    - listitem:
      - link "Curated Collections":
        - /url: /collections
    - listitem:
      - link "Hand-Knotted Rugs":
        - /url: /category/hand-knotted-rugs
    - listitem:
      - link "Hand-Tufted Rugs":
        - /url: /category/hand-tufted-rugs
    - listitem:
      - link "Flat-Weave Rugs":
        - /url: /category/flat-weave-rugs
    - listitem:
      - link "Custom Rug Commission":
        - /url: /customize-inquiry
  - button "Trade & Atelier"
  - list:
    - listitem:
      - link "Trade Program (B2B)":
        - /url: /trade
    - listitem:
      - link "Trade Portal Access":
        - /url: /trade/portal
    - listitem:
      - link "Our Heritage & Looms":
        - /url: /about
    - listitem:
      - link "Master Artisans":
        - /url: /artisans
    - listitem:
      - link "Rug Care & Maintenance":
        - /url: /care-guide
    - listitem:
      - link "Company Profile":
        - /url: /company-profile
  - heading "Atelier Dispatch" [level=3]
  - paragraph: Receive curated previews of new weaves, lookbooks, and private exhibition invites.
  - text: Email address for atelier dispatch
  - textbox "Email address for atelier dispatch":
    - /placeholder: Your email address
  - button "Subscribe to Journal"
  - paragraph:
    - text: By subscribing, you agree to our
    - link "Privacy Policy":
      - /url: /privacy
    - text: . Unsubscribe anytime.
  - paragraph: © 2026 Knotiq Rugs. Handcrafted in Bhadohi, India. All rights reserved.
  - link "Terms of Service":
    - /url: /terms
  - link "Privacy Policy":
    - /url: /privacy
  - link "Returns & Guarantees":
    - /url: /refund-policy
  - link "Shipping Policy":
    - /url: /shipping
  - button "Cookie Preferences"
  - link "Sitemap":
    - /url: /sitemap
- complementary "WhatsApp Support":
  - link "Chat with Knotiq Rugs on WhatsApp":
    - /url: https://wa.me/971582549695?text=Hello%20Knotiq%20Rugs%2C%20I%20would%20like%20to%20inquire%20about%20your%20handcrafted%20rugs.
    - img
- alert
- dialog "Your privacy, your choice":
  - heading "Your privacy, your choice" [level=2]
  - paragraph:
    - text: We use strictly necessary cookies to ensure our atelier operates securely. With your consent, we also use analytics and personalization cookies to refine your handcrafted rug experience. Read our
    - link "Privacy Policy":
      - /url: /privacy
    - text: and
    - link "Cookie Policy":
      - /url: /cookies
    - text: .
  - button "Reject all"
  - button "Accept all"
  - button "Customize preferences"
```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | 
  3   | test.describe("Customer Authentication & Account Suite", () => {
  4   |   test.beforeEach(async ({ context }) => {
  5   |     // Clear cookies between tests to ensure clean state
  6   |     await context.clearCookies();
  7   |   });
  8   | 
  9   |   // -------------------------------------------------------------------------
  10  |   // 1. Direct Access Protection
  11  |   // -------------------------------------------------------------------------
  12  |   test("Unauthorized visitor to /profile is redirected to /login", async ({ page }) => {
  13  |     await page.goto("/profile");
  14  |     await expect(page).toHaveURL(/\/login/);
  15  |   });
  16  | 
  17  |   // -------------------------------------------------------------------------
  18  |   // 2. Wrong Password Handling
  19  |   // -------------------------------------------------------------------------
  20  |   test("Login with incorrect password displays error alert", async ({ page }) => {
  21  |     await page.goto("/login");
  22  |     await expect(page).toHaveURL(/\/login/);
  23  | 
  24  |     // Fill customer email with incorrect password
  25  |     await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
  26  |     await page.fill("input[name='password'], input[type='password']", "WrongPassword123!");
  27  | 
  28  |     // Submit sign in
  29  |     await page.click("button[type='submit']");
  30  | 
  31  |     // Expect inline error or toast alert
  32  |     const errorAlert = page.locator("text=/Invalid email or password|Invalid credentials/i");
> 33  |     await expect(errorAlert.first()).toBeVisible({ timeout: 5000 });
      |                                      ^ Error: expect(locator).toBeVisible() failed
  34  |   });
  35  | 
  36  |   // -------------------------------------------------------------------------
  37  |   // 3. Valid Customer Login & Session Establishment
  38  |   // -------------------------------------------------------------------------
  39  |   test("Login with valid customer credentials succeeds and redirects", async ({ page, context }) => {
  40  |     await page.goto("/login");
  41  | 
  42  |     await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
  43  |     await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
  44  | 
  45  |     await page.click("button[type='submit']");
  46  | 
  47  |     // Wait for redirect away from /login
  48  |     await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 8000 });
  49  | 
  50  |     // Verify auth_session cookie is set
  51  |     const cookies = await context.cookies();
  52  |     const sessionCookie = cookies.find((c) => c.name === "auth_session");
  53  |     expect(sessionCookie).toBeDefined();
  54  |     expect(sessionCookie?.value.length).toBeGreaterThan(20);
  55  |   });
  56  | 
  57  |   // -------------------------------------------------------------------------
  58  |   // 4. Authenticated Profile & Address Inspection
  59  |   // -------------------------------------------------------------------------
  60  |   test("Logged-in customer can access /profile and view saved addresses", async ({ page }) => {
  61  |     // 1. Login first
  62  |     await page.goto("/login?redirect=/profile");
  63  |     await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
  64  |     await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
  65  |     await page.click("button[type='submit']");
  66  | 
  67  |     // Wait for navigation to /profile
  68  |     await page.waitForURL(/\/profile/, { timeout: 8000 });
  69  | 
  70  |     // Header check
  71  |     await expect(page.locator("h1")).toContainText(/My Profile/i);
  72  | 
  73  |     // Customer details check
  74  |     await expect(page.locator("text=customer@knotiq.local")).toBeVisible();
  75  | 
  76  |     // Verify seeded addresses are visible
  77  |     const addressSection = page.locator("text=/Saved Addresses/i");
  78  |     await expect(addressSection.first()).toBeVisible();
  79  | 
  80  |     // Should display at least 1 address card
  81  |     const addressCards = page.locator("text=/India|United States|USA|Dubai/i");
  82  |     await expect(addressCards.first()).toBeVisible();
  83  |   });
  84  | 
  85  |   // -------------------------------------------------------------------------
  86  |   // 5. Logout Flow & Session Revocation
  87  |   // -------------------------------------------------------------------------
  88  |   test("Logout revokes session and subsequent /profile access redirects to /login", async ({ page, context }) => {
  89  |     // 1. Login
  90  |     await page.goto("/login?redirect=/profile");
  91  |     await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
  92  |     await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
  93  |     await page.click("button[type='submit']");
  94  |     await page.waitForURL(/\/profile/, { timeout: 8000 });
  95  | 
  96  |     // 2. Clear cookies simulating logout or trigger logout
  97  |     await context.clearCookies();
  98  | 
  99  |     // 3. Try to navigate to /profile again
  100 |     await page.goto("/profile");
  101 |     await expect(page).toHaveURL(/\/login/);
  102 |   });
  103 | });
  104 | 
```