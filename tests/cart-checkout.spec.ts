import { test, expect } from "@playwright/test";

test.describe("Cart & Checkout End-to-End Suite", () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
  });

  // -------------------------------------------------------------------------
  // 1. Price-on-Request Protection
  // -------------------------------------------------------------------------
  test("Price-on-Request product cannot be directly added to cart", async ({ page }) => {
    await page.goto("/product/bespoke-sovereign-carpet");
    await expect(page).toHaveURL(/\/product\/bespoke-sovereign-carpet/);

    // Should NOT have an "Add to cart" button
    const addToCartBtn = page.getByRole("button", { name: /Add to cart/i });
    await expect(addToCartBtn).toHaveCount(0);

    // Should have quote/inquiry action
    const quoteBtn = page.locator("button:has-text('Quote'), button:has-text('Inquire'), a:has-text('Quote')").first();
    await expect(quoteBtn).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // 2. Add to Cart Flow for Standard Rug
  // -------------------------------------------------------------------------
  test("Add standard variant to cart and verify in cart view", async ({ page }) => {
    // 1. Visit Agra Royal Silk Rug
    await page.goto("/product/agra-royal-silk");
    await expect(page.locator("h1")).toContainText("Agra Royal Silk Rug");

    // 2. Select standard size from combobox
    const sizeCombobox = page.getByRole("combobox").first();
    if (await sizeCombobox.isVisible()) {
      await sizeCombobox.click();
      const option = page.locator("[role='option']").filter({ hasText: /5\s*[x×]\s*8/i }).first();
      await expect(option).toBeVisible({ timeout: 5000 });
      await option.click();
    }

    // 3. Click Add to cart
    const addToCartBtn = page.getByRole("button", { name: /Add to cart/i });
    await expect(addToCartBtn).toBeEnabled();
    await addToCartBtn.click();
    await expect(page.locator("text=/Added to/i").first()).toBeVisible({ timeout: 10000 });

    // 4. Navigate to cart or wait for slide-over drawer
    await page.goto("/cart");
    await expect(page).toHaveURL(/\/cart/);

    // Cart should contain Agra Royal Silk Rug
    const itemTitle = page.locator("text=/Agra Royal Silk Rug/i");
    await expect(itemTitle.first()).toBeVisible({ timeout: 8000 });
  });

  // -------------------------------------------------------------------------
  // 3. Complete Checkout Journey with COD & Customer Account
  // -------------------------------------------------------------------------
  test("Customer adds to cart, applies coupon, and places COD order successfully", async ({ page }) => {
    // 1. Login as dummy customer first
    await page.goto("/login");
    await page.fill("input[name='email'], input[type='email']", "customer@knotiq.local");
    await page.fill("input[name='password'], input[type='password']", "DevCustomer@2026!");
    await page.click("button[type='submit']");
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 8000 });

    // 2. Add Jaipur Geometric Wool Rug to cart
    await page.goto("/product/jaipur-geometric-wool");
    const sizeCombobox = page.getByRole("combobox").first();
    if (await sizeCombobox.isVisible()) {
      await sizeCombobox.click();
      const option = page.locator("[role='option']").filter({ hasText: /6\s*[x×]\s*9/i }).first();
      await expect(option).toBeVisible({ timeout: 5000 });
      await option.click();
    }

    const addToCartBtn = page.getByRole("button", { name: /Add to cart/i });
    await expect(addToCartBtn).toBeEnabled();
    await addToCartBtn.click();
    await expect(page.locator("text=/Added to/i").first()).toBeVisible({ timeout: 10000 });

    // 3. Go to /cart first to verify item exists in cart, then click checkout
    await page.goto("/cart");
    await expect(page).toHaveURL(/\/cart/);
    await expect(page.locator("text=/Jaipur Geometric Wool Rug/i").first()).toBeVisible({ timeout: 8000 });

    const checkoutLink = page.getByRole("link", { name: /Proceed to Checkout|Checkout/i }).or(page.locator("a[href*='/checkout']")).first();
    await expect(checkoutLink).toBeVisible();
    await checkoutLink.click();

    await page.waitForURL(/\/checkout/, { timeout: 8000 });
    await expect(page).toHaveURL(/\/checkout/);

    // 4. Verify checkout components: Cart summary, Address, Payment Methods
    await expect(page.locator("text=/Jaipur Geometric Wool Rug/i").first()).toBeVisible();

    // 5. Apply Promo / Coupon Code: DIWALI-2026
    const couponInput = page.locator("input[placeholder*='coupon' i], input[placeholder*='promo' i], input[name='coupon']").first();
    if (await couponInput.isVisible()) {
      await couponInput.fill("DIWALI-2026");
      const applyBtn = page.locator("button:has-text('Apply')").first();
      if (await applyBtn.isVisible()) {
        await applyBtn.click();
      }
    }

    // 6. Step 1: Continue to Delivery Options
    const continueDeliveryBtn = page.getByRole("button", { name: /Continue to Delivery/i });
    if (await continueDeliveryBtn.isVisible()) {
      await continueDeliveryBtn.click();
    }

    // 7. Step 2: Continue to Payment
    const continuePaymentBtn = page.getByRole("button", { name: /Continue to Payment/i });
    await expect(continuePaymentBtn).toBeVisible({ timeout: 8000 });
    await continuePaymentBtn.click();

    // 8. Step 3: Select COD Payment Method
    const codOption = page.locator("text=/Cash on Delivery/i").first();
    await expect(codOption).toBeVisible({ timeout: 8000 });
    await codOption.click();

    // 9. Accept mandatory terms checkbox
    const termsCheckbox = page.locator("input[type='checkbox']").first();
    if (await termsCheckbox.isVisible()) {
      await termsCheckbox.check();
    }

    // 10. Place Order
    const placeOrderBtn = page.locator("button:has-text('Place Order')").first();
    await expect(placeOrderBtn).toBeVisible();
    await placeOrderBtn.click();

    // 8. Expect redirect to Order Success Page
    await page.waitForURL(/\/order\/success/, { timeout: 15000 });
    await expect(page).toHaveURL(/\/order\/success/);

    // 9. Verify Order Success Page content
    const orderConfirmed = page.locator("text=/Order Confirmed|Thank You|Order Placed/i");
    await expect(orderConfirmed.first()).toBeVisible();

    // Order number is rendered (e.g. Order #5)
    const orderNum = page.locator("text=/Order #/i");
    await expect(orderNum.first()).toBeVisible();
  });
});
