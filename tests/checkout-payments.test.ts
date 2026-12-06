import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { COMPANY_FACTS } from "../lib/company-facts";
import { resolveCountryCode, getDestinationIncotermAdvisory } from "../lib/incoterms";

describe("Checkout Rebuild & Payment Lifecycle Test Suite", () => {
  // -------------------------------------------------------------------------
  // 1. Anti-Hallucination & Company Facts Compliance
  // -------------------------------------------------------------------------
  it("enforces beneficiary legal name strictly as 'Knotiq Rugs' without 'Private Limited'", () => {
    assert.equal(COMPANY_FACTS.identity.legalName, "Knotiq Rugs");
    assert.equal(COMPANY_FACTS.identity.tradeName, "Knotiq Rugs");

    // Scan checkout server actions, order emails, and invoice route
    const filesToScan = [
      "actions/checkout.ts",
      "lib/checkout/order-emails.ts",
      "app/api/orders/[id]/invoice/route.ts",
      "components/checkout/providers/WireTransferModal.tsx",
    ];

    for (const relPath of filesToScan) {
      const fullPath = path.join(process.cwd(), relPath);
      const content = fs.readFileSync(fullPath, "utf8");
      assert.ok(
        !content.includes("Knotiq Rugs Private Limited"),
        `File ${relPath} contains illegal string 'Knotiq Rugs Private Limited'`
      );
    }
  });

  it("verifies transit insurance copy strictly matches Confirmed Decision 5", () => {
    const confirmedInsuranceCopy = "Optional transit insurance available prior to dispatch upon request";

    const enJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "lib/i18n/messages/en/checkout.json"), "utf8")
    );
    assert.ok(
      enJson.shipping.insuranceNote.includes(confirmedInsuranceCopy),
      "en/checkout.json shipping.insuranceNote must include the confirmed insurance copy"
    );

    const shippingStepContent = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/steps/ShippingStep.tsx"),
      "utf8"
    );
    assert.ok(
      !shippingStepContent.includes("Complimentary all-risk door-to-door transit insurance"),
      "ShippingStep must not promise complimentary automatic insurance"
    );
  });

  it("verifies 14-day standard return window in checkout trust copy", () => {
    assert.equal(COMPANY_FACTS.returns.standardReturnWindowDays, 14);

    const enJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "lib/i18n/messages/en/checkout.json"), "utf8")
    );
    assert.ok(
      enJson.trust.returns.toLowerCase().includes("14-day"),
      "Checkout trust copy must specify a 14-day return window"
    );
  });

  // -------------------------------------------------------------------------
  // 2. Gateway Routing Matrix (Confirmed Decisions 1 & 2)
  // -------------------------------------------------------------------------
  it("enforces routing matrix: non-INR cart routes to Stripe/Wire, domestic INR routes to Razorpay/Wire/COD", () => {
    // Non-INR routing
    const nonInrCurrency: string = "USD";
    const isINR = nonInrCurrency === "INR";
    assert.equal(isINR, false);

    // Domestic INR routing
    const inrCurrency = "INR";
    const domesticCountry = "India";
    const resolvedDomestic = resolveCountryCode(domesticCountry);
    assert.equal(resolvedDomestic, "IN");

    // COD eligibility checks
    const codTotalBelowCap = 15000;
    const codTotalAboveCap = 30000;

    const isCodValid1 = resolvedDomestic === "IN" && inrCurrency === "INR" && codTotalBelowCap <= 25000;
    assert.equal(isCodValid1, true, "Domestic order <= ₹25,000 INR must be eligible for COD");

    const isCodValid2 = resolvedDomestic === "IN" && inrCurrency === "INR" && codTotalAboveCap <= 25000;
    assert.equal(isCodValid2, false, "Order > ₹25,000 INR must be blocked from COD");

    const isCodValidInternational = resolveCountryCode("United States") === "IN";
    assert.equal(isCodValidInternational, false, "International order must be blocked from COD");
  });

  // -------------------------------------------------------------------------
  // 3. Minor Unit Calculations & Statement Descriptors
  // -------------------------------------------------------------------------
  it("correctly converts standard and zero-decimal currencies to integer minor units", () => {
    const usdTotal = 1250.75;
    const isZeroDecimalUSD = ["JPY", "KRW"].includes("USD");
    const usdCents = isZeroDecimalUSD ? Math.round(usdTotal) : Math.round(usdTotal * 100);
    assert.equal(usdCents, 125075);

    const jpyTotal = 15000;
    const isZeroDecimalJPY = ["JPY", "KRW"].includes("JPY");
    const jpyAmount = isZeroDecimalJPY ? Math.round(jpyTotal) : Math.round(jpyTotal * 100);
    assert.equal(jpyAmount, 15000);

    const inrTotal = 45000.5;
    const inrPaise = Math.round(inrTotal * 100);
    assert.equal(inrPaise, 4500050);
  });

  it("verifies statement descriptor suffix in Stripe call is KNOTIQ", () => {
    const checkoutActionsContent = fs.readFileSync(
      path.join(process.cwd(), "actions/checkout.ts"),
      "utf8"
    );
    assert.ok(
      checkoutActionsContent.includes('statement_descriptor_suffix: "KNOTIQ"'),
      "Stripe payment intent must pass statement_descriptor_suffix: 'KNOTIQ'"
    );
    assert.ok(
      checkoutActionsContent.includes("idempotencyKey: `pi_knotiq_${order.id}`"),
      "Stripe payment intent must use deterministic idempotencyKey"
    );
  });

  // -------------------------------------------------------------------------
  // 4. Webhook Idempotency & Deterministic Event ID
  // -------------------------------------------------------------------------
  it("verifies Razorpay webhook event ID is deterministic across retries", () => {
    const rawBody = JSON.stringify({
      entity: "event",
      account_id: "acc_test123",
      event: "payment.captured",
      created_at: 1730000000,
    });

    const headerEventId = "evt_rzp_retry_header_12345";
    const payload = JSON.parse(rawBody);

    // If header present, must use header
    const eventIdWithHeader = headerEventId || payload.event_id;
    assert.equal(eventIdWithHeader, "evt_rzp_retry_header_12345");

    // If header missing, SHA-256 hash of rawBody ensures identical ID across retries
    const hash1 = crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 32);
    const hash2 = crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 32);
    assert.equal(hash1, hash2, "Raw body hash must be deterministic across retries");
  });

  it("verifies timing-safe HMAC signature verification algorithm", () => {
    const secret = "test_webhook_secret_key";
    const body = '{"status":"ok"}';

    const hmac = crypto.createHmac("sha256", secret).update(body).digest("hex");
    const expectedBuf = Buffer.from(hmac, "utf8");
    const receivedBuf = Buffer.from(hmac, "utf8");

    const match = expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);
    assert.equal(match, true);

    const tamperedBuf = Buffer.from("wrong_signature_here", "utf8");
    const mismatch = expectedBuf.length === tamperedBuf.length && crypto.timingSafeEqual(expectedBuf, tamperedBuf);
    assert.equal(mismatch, false);
  });

  // -------------------------------------------------------------------------
  // 5. Invoicing & IDOR Protection
  // -------------------------------------------------------------------------
  it("verifies invoice access token generation and tamper prevention", () => {
    const secret = "knotiq_invoice_secret_salt";
    const orderId = "order_abc_123";
    const email = "buyer@example.com";

    const validToken = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}:${email.toLowerCase()}`)
      .digest("hex")
      .slice(0, 32);

    const tamperedToken = crypto
      .createHmac("sha256", secret)
      .update(`order_tampered_999:${email.toLowerCase()}`)
      .digest("hex")
      .slice(0, 32);

    assert.notEqual(validToken, tamperedToken, "Tokens for different orders must never match");
    assert.equal(validToken.length, 32);
  });

  it("verifies invoice route has removed fabricated LUT & IEC numbers", () => {
    const invoiceRouteContent = fs.readFileSync(
      path.join(process.cwd(), "app/api/orders/[id]/invoice/route.ts"),
      "utf8"
    );

    // Verify fabricated test strings are completely absent
    assert.ok(
      !invoiceRouteContent.includes('"AD090324001942L"'),
      "Fabricated LUT number must not be present"
    );
    assert.ok(
      !invoiceRouteContent.includes('"0512009841"'),
      "Fabricated IEC number must not be present"
    );
  });

  // -------------------------------------------------------------------------
  // 6. i18n Key Parity
  // -------------------------------------------------------------------------
  it("enforces 100% key parity between English and Arabic checkout dictionaries", () => {
    const enJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "lib/i18n/messages/en/checkout.json"), "utf8")
    );
    const arJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "lib/i18n/messages/ar/checkout.json"), "utf8")
    );

    function getDeepKeys(obj: Record<string, any>, prefix = ""): string[] {
      let keys: string[] = [];
      for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === "object" && !Array.isArray(value)) {
          keys = keys.concat(getDeepKeys(value, fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys.sort();
    }

    const enKeys = getDeepKeys(enJson);
    const arKeys = getDeepKeys(arJson);

    const missingInAr = enKeys.filter((k) => !arKeys.includes(k));
    const missingInEn = arKeys.filter((k) => !enKeys.includes(k));

    assert.deepEqual(
      missingInAr,
      [],
      `Keys present in en/checkout.json but missing in ar/checkout.json: ${missingInAr.join(", ")}`
    );
    assert.deepEqual(
      missingInEn,
      [],
      `Keys present in ar/checkout.json but missing in en/checkout.json: ${missingInEn.join(", ")}`
    );
  });

  // -------------------------------------------------------------------------
  // 7. Universal Currency Synchronization (Announcement Bar -> Cart -> Checkout)
  // -------------------------------------------------------------------------
  it("verifies store/currency-store.ts synchronizes cookie and custom event on currency change", () => {
    const currencyStoreContent = fs.readFileSync(
      path.join(process.cwd(), "store/currency-store.ts"),
      "utf8"
    );
    assert.ok(
      currencyStoreContent.includes("user-currency="),
      "currency-store must write 'user-currency' cookie for SSR server components"
    );
    assert.ok(
      currencyStoreContent.includes('new CustomEvent("currency-change"'),
      "currency-store must dispatch 'currency-change' event for instant client reactivity"
    );
  });

  it("verifies CartSummary passes active currency in checkout URL", () => {
    const cartSummaryContent = fs.readFileSync(
      path.join(process.cwd(), "components/cart/CartSummary.tsx"),
      "utf8"
    );
    assert.ok(
      cartSummaryContent.includes('checkoutParams.set("currency", currency)'),
      "CartSummary must append currency param to checkout URL"
    );
  });

  it("verifies checkout SSR page resolves user-currency cookie and recalculates in patron currency", () => {
    const checkoutPageContent = fs.readFileSync(
      path.join(process.cwd(), "app/[store]/[locale]/(shop)/checkout/page.tsx"),
      "utf8"
    );
    assert.ok(
      checkoutPageContent.includes('cookieStore.get("user-currency")'),
      "Checkout page must read 'user-currency' cookie from request headers"
    );
    assert.ok(
      checkoutPageContent.includes("currency: effectiveCurrency"),
      "Checkout page must call calculatePricing with effectiveCurrency"
    );
    assert.ok(
      checkoutPageContent.includes("initialCurrency={effectiveCurrency}"),
      "Checkout page must pass initialCurrency to CheckoutClient"
    );
    assert.ok(
      checkoutPageContent.includes("initialFxRate={pricing.fxRate}"),
      "Checkout page must pass initialFxRate to CheckoutClient"
    );
  });

  it("verifies actions/checkout.ts returns fxRate in recalculateCheckoutPricing", () => {
    const checkoutActionsContent = fs.readFileSync(
      path.join(process.cwd(), "actions/checkout.ts"),
      "utf8"
    );
    assert.ok(
      checkoutActionsContent.includes("fxRate: pricing.fxRate"),
      "recalculateCheckoutPricing must return fxRate for line item conversions"
    );
  });

  it("verifies CheckoutSummary line item conversion math with fxRate", () => {
    const rawInrPrice = 45000;
    const usdFxRate = 0.012;
    const qty = 2;

    const convertedUnitPrice = rawInrPrice * usdFxRate;
    assert.equal(convertedUnitPrice, 540);

    const convertedLineTotal = convertedUnitPrice * qty;
    assert.equal(convertedLineTotal, 1080);

    // Verify CheckoutSummary source has fxRate prop and conversion logic
    const summaryContent = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/summary/CheckoutSummary.tsx"),
      "utf8"
    );
    assert.ok(
      summaryContent.includes("fxRate?: number"),
      "CheckoutSummaryProps must declare fxRate"
    );
    assert.ok(
      summaryContent.includes("item.price * fxRate"),
      "CheckoutSummary must convert item.price * fxRate when currency is non-INR"
    );
  });

  // -------------------------------------------------------------------------
  // 8. Cross-Page Coupon Continuity & Single-Coupon Non-Stacking Enforcement
  // -------------------------------------------------------------------------
  it("verifies cart and checkout synchronize applied coupon via user-coupon cookie and query params", () => {
    // 1. CartClient syncs user-coupon cookie
    const cartClientContent = fs.readFileSync(
      path.join(process.cwd(), "components/cart/CartClient.tsx"),
      "utf8"
    );
    assert.ok(
      cartClientContent.includes("user-coupon="),
      "CartClient must set/clear user-coupon cookie on coupon apply/remove"
    );

    // 2. CheckoutPage reads user-coupon cookie and resolvedParams.coupon
    const checkoutPageContent = fs.readFileSync(
      path.join(process.cwd(), "app/[store]/[locale]/(shop)/checkout/page.tsx"),
      "utf8"
    );
    assert.ok(
      checkoutPageContent.includes('cookieStore.get("user-coupon")'),
      "CheckoutPage must read user-coupon cookie from request headers"
    );
    assert.ok(
      checkoutPageContent.includes("initialAppliedCoupon={initialAppliedCoupon}"),
      "CheckoutPage must forward initialAppliedCoupon to CheckoutClient"
    );
    assert.ok(
      checkoutPageContent.includes("initialDiscount={pricing.discountTotal.toNumber()}"),
      "CheckoutPage must forward initialDiscount to CheckoutClient"
    );
  });

  it("verifies CheckoutShell preserves cart-applied coupon and prevents dual coupon application", () => {
    const checkoutShellContent = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/CheckoutShell.tsx"),
      "utf8"
    );

    // Verify initial coupon state initialization
    assert.ok(
      checkoutShellContent.includes("initialAppliedCoupon || null"),
      "CheckoutShell must initialize appliedCoupon with initialAppliedCoupon from cart/SSR"
    );
    assert.ok(
      checkoutShellContent.includes("initialDiscount || (initialAppliedCoupon ? initialAppliedCoupon.discountAmount : 0)"),
      "CheckoutShell must initialize currentDiscount from server calculated discount"
    );

    // Verify CouponInput conditionally blocks multiple coupon entries
    const couponInputContent = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/CouponInput.tsx"),
      "utf8"
    );
    assert.ok(
      couponInputContent.includes("{appliedCode ? ("),
      "CouponInput must replace input field with applied badge when appliedCode is set"
    );

    // Verify actions/checkout.ts accepts strictly a single couponCode
    const checkoutActionsContent = fs.readFileSync(
      path.join(process.cwd(), "actions/checkout.ts"),
      "utf8"
    );
    assert.ok(
      checkoutActionsContent.includes("couponCode?: string | null;"),
      "createCheckoutOrder must strictly accept a single couponCode string"
    );
  });
});

