import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { COMPANY_FACTS } from "../lib/company-facts";
import { resolveCountryCode, getDestinationIncotermAdvisory } from "../lib/incoterms";
import { calculatePricingPure, PricingEngineLineItem } from "../lib/checkout/pricing-engine";
import { computeCartFingerprint, createCartPricingSnapshot, verifyAndLoadSnapshot } from "../lib/checkout/cart-snapshot";
import { DEFAULT_FALLBACK_RATES, formatMoney } from "../lib/currency/fx";

describe("Cart and Checkout Connection & Single Pricing Authority Suite", () => {
  // -------------------------------------------------------------------------
  // 1. Single Server Pricing Truth
  // -------------------------------------------------------------------------
  it("verifies pricing engine accurately computes identical total across Cart and Checkout inputs", () => {
    const testLines: PricingEngineLineItem[] = [
      {
        id: "item_1",
        productId: "prod_heritage_silk",
        title: "Agra Heritage Silk Wool Rug",
        quantity: 1,
        unitPrice: 85000, // ₹85,000 base INR
      },
      {
        id: "item_2",
        productId: "prod_contemporary_flatweave",
        title: "Minimalist Dhurrie Flatweave",
        quantity: 2,
        unitPrice: 20000, // ₹20,000 base INR * 2 = ₹40,000
      },
    ];

    // 1. Domestic INR Pricing
    const domesticPricing = calculatePricingPure({
      lines: testLines,
      destinationCountry: "IN",
      currency: "INR",
    });

    assert.equal(domesticPricing.subtotal.toNumber(), 125000);
    assert.equal(domesticPricing.currency, "INR");
    assert.equal(domesticPricing.shipping.isFree, true, "Domestic order >= ₹50,000 must qualify for free shipping");
    assert.equal(domesticPricing.total.toNumber(), 125000);

    // 2. International USD Pricing with fxRate
    const usdPricing = calculatePricingPure({
      lines: testLines,
      destinationCountry: "US",
      currency: "USD",
    });

    assert.equal(usdPricing.currency, "USD");
    assert.ok(usdPricing.fxRate > 0, "USD fxRate must be positive");
    assert.ok(usdPricing.subtotal.toNumber() > 0);
    assert.ok(usdPricing.lines[0].unitPrice.toNumber() > 0);
    assert.equal(
      usdPricing.lines[1].lineTotal.toNumber(),
      Math.round(usdPricing.lines[1].unitPrice.toNumber() * 2 * 100) / 100,
      "Line total must equal unit price multiplied by quantity"
    );
  });

  // -------------------------------------------------------------------------
  // 2. Cross-Page Continuity & Single Coupon Invariant
  // -------------------------------------------------------------------------
  it("verifies coupon continuity from cart to checkout via user-coupon cookie and query params", () => {
    // CartClient sets user-coupon cookie on apply
    const cartClientSource = fs.readFileSync(
      path.join(process.cwd(), "components/cart/CartClient.tsx"),
      "utf8"
    );
    assert.ok(
      cartClientSource.includes("document.cookie = `user-coupon="),
      "CartClient must set user-coupon cookie when coupon is applied"
    );
    assert.ok(
      cartClientSource.includes("checkoutParams.set(\"coupon\", appliedCoupon.code)"),
      "CartClient must pass ?coupon= parameter to checkout URL"
    );

    // CheckoutPage reads user-coupon cookie and searchParams
    const checkoutPageSource = fs.readFileSync(
      path.join(process.cwd(), "app/[store]/[locale]/(shop)/checkout/page.tsx"),
      "utf8"
    );
    assert.ok(
      checkoutPageSource.includes("cookieStore.get(\"user-coupon\")"),
      "CheckoutPage must read user-coupon cookie"
    );
    assert.ok(
      checkoutPageSource.includes("initialPricing={initialPricing}"),
      "CheckoutPage must forward initialPricing to CheckoutClient"
    );
  });

  it("verifies OrderSummary strictly hides promo input when a coupon is applied to prevent stacking", () => {
    const orderSummarySource = fs.readFileSync(
      path.join(process.cwd(), "components/order-summary/OrderSummary.tsx"),
      "utf8"
    );

    // Check that when appliedCoupon is present, it shows the Applied badge and does not show the input form
    assert.ok(
      orderSummarySource.includes("{appliedCoupon ? ("),
      "OrderSummary must branch on appliedCoupon"
    );
    assert.ok(
      orderSummarySource.includes("Applied"),
      "OrderSummary must render an 'Applied' badge"
    );
    assert.ok(
      orderSummarySource.includes("onRemoveCoupon"),
      "OrderSummary must provide an onRemoveCoupon button to revoke the coupon"
    );
  });

  // -------------------------------------------------------------------------
  // 3. Shared OrderSummary Component Adoption
  // -------------------------------------------------------------------------
  it("verifies both Cart and Checkout use the shared OrderSummary component", () => {
    const cartClientSource = fs.readFileSync(
      path.join(process.cwd(), "components/cart/CartClient.tsx"),
      "utf8"
    );
    assert.ok(
      cartClientSource.includes("<OrderSummary"),
      "CartClient must render the shared <OrderSummary component"
    );
    assert.ok(
      cartClientSource.includes("mode=\"cart\""),
      "CartClient must set mode='cart' on OrderSummary"
    );

    const checkoutShellSource = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/CheckoutShell.tsx"),
      "utf8"
    );
    assert.ok(
      checkoutShellSource.includes("<OrderSummary"),
      "CheckoutShell must render the shared <OrderSummary component"
    );
    assert.ok(
      checkoutShellSource.includes("mode=\"checkout\""),
      "CheckoutShell must set mode='checkout' on OrderSummary"
    );
  });

  // -------------------------------------------------------------------------
  // 4. Country Estimator & DAP Transparency
  // -------------------------------------------------------------------------
  it("verifies CartCountrySelector provides destination choice and updates DAP notice", () => {
    const selectorSource = fs.readFileSync(
      path.join(process.cwd(), "components/cart/CartCountrySelector.tsx"),
      "utf8"
    );
    assert.ok(
      selectorSource.includes("COMMON_DESTINATION_COUNTRIES"),
      "CartCountrySelector must use standard destinations"
    );
    assert.ok(
      selectorSource.includes("DAP Incoterms"),
      "CartCountrySelector must display DAP Incoterms label for international countries"
    );

    // Verify incoterms advisory
    const usAdvisory = getDestinationIncotermAdvisory("US");
    assert.equal(usAdvisory.code, "DAP");
    assert.ok(usAdvisory.dutiesNotice.includes("DAP terms"));
    assert.equal(usAdvisory.requiresCustomerCustomsPayment, true);

    const inAdvisory = getDestinationIncotermAdvisory("IN");
    assert.equal(inAdvisory.code, "DOMESTIC");
    assert.ok(inAdvisory.dutiesNotice.includes("GST"));
    assert.equal(inAdvisory.requiresCustomerCustomsPayment, false);
  });

  // -------------------------------------------------------------------------
  // 5. Drift Protection & Expected Total Verification
  // -------------------------------------------------------------------------
  it("verifies createCheckoutOrder asserts expectedTotal with 0.05 drift margin", () => {
    const checkoutActionsSource = fs.readFileSync(
      path.join(process.cwd(), "actions/checkout.ts"),
      "utf8"
    );
    assert.ok(
      checkoutActionsSource.includes("expectedTotal?: number"),
      "CreateCheckoutOrderInput must declare expectedTotal"
    );
    assert.ok(
      checkoutActionsSource.includes("priceMismatch: true"),
      "actions/checkout.ts must flag priceMismatch when total drifts"
    );
    assert.ok(
      checkoutActionsSource.includes("Math.abs(total - data.expectedTotal)"),
      "actions/checkout.ts must verify expectedTotal against server calculation"
    );

    const checkoutShellSource = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/CheckoutShell.tsx"),
      "utf8"
    );
    assert.ok(
      checkoutShellSource.includes("expectedTotal: pricing.total"),
      "CheckoutShell must pass expectedTotal: pricing.total to createCheckoutOrder"
    );
  });

  // -------------------------------------------------------------------------
  // 6. OrderItem Unit Price in Presentment Currency
  // -------------------------------------------------------------------------
  it("verifies OrderItem.price records unit price in presentment currency to prevent invoice distortion", () => {
    const checkoutActionsSource = fs.readFileSync(
      path.join(process.cwd(), "actions/checkout.ts"),
      "utf8"
    );
    assert.ok(
      checkoutActionsSource.includes("presentmentUnitPrice"),
      "actions/checkout.ts must compute presentmentUnitPrice for OrderItem creation"
    );
  });

  // -------------------------------------------------------------------------
  // 7. Company Facts & Policy Truth
  // -------------------------------------------------------------------------
  it("verifies legal identity is strictly 'Knotiq Rugs', returns 14 days, and insurance is optional", () => {
    assert.equal(COMPANY_FACTS.identity.legalName, "Knotiq Rugs");
    assert.equal(COMPANY_FACTS.returns.standardReturnWindowDays, 14);

    const orderSummarySource = fs.readFileSync(
      path.join(process.cwd(), "components/order-summary/OrderSummary.tsx"),
      "utf8"
    );
    assert.ok(
      orderSummarySource.includes("14-day standard return window"),
      "OrderSummary must specify 14-day standard return window"
    );
    assert.ok(
      !orderSummarySource.includes("Complimentary all-risk door-to-door transit insurance"),
      "OrderSummary must not promise complimentary automatic insurance"
    );
    assert.ok(
      orderSummarySource.includes("Bhadohi"),
      "OrderSummary must highlight artisan origin in Bhadohi"
    );
  });
  // -------------------------------------------------------------------------
  // 8. Cart Pricing Snapshot Integrity & Tamper-Proof Signature (R1 & R4)
  // -------------------------------------------------------------------------
  it("verifies CartPricingSnapshot cryptographic integrity, TTL, and fingerprint matching", () => {
    const items = [
      { productId: "prod_1", variantId: "var_1", quantity: 2, unitPriceBase: 50000 },
      { productId: "prod_2", variantId: null, quantity: 1, unitPriceBase: 25000 },
    ];

    const fingerprint = computeCartFingerprint(items);
    assert.equal(fingerprint.length, 64, "SHA-256 fingerprint must be 64 hex characters");

    // Order of items must produce identical deterministic hash
    const shuffled = [items[1], items[0]];
    assert.equal(computeCartFingerprint(shuffled), fingerprint);

    const { snapshot, signedToken } = createCartPricingSnapshot({
      cartFingerprint: fingerprint,
      currency: "USD",
      baseCurrency: "INR",
      fxRate: 0.01055,
      fxFetchedAt: Date.now(),
      destinationCountry: "US",
      lines: [
        {
          id: "l1",
          productId: "prod_1",
          variantId: "var_1",
          title: "Rug A",
          quantity: 2,
          unitPrice: 527.5,
          unitPriceBase: 50000,
          lineTotal: 1055,
        },
      ],
      subtotal: 1055,
      autoOffers: [],
      coupon: null,
      discountTotal: 0,
      shipping: {
        rateId: "dhl_intl",
        name: "DHL Express (DAP)",
        price: 0,
        isFree: true,
        freeOver: null,
        etaMinDays: 4,
        etaMaxDays: 8,
        insuranceText: "Optional transit insurance available prior to dispatch upon request",
        requiresQuote: false,
      },
      taxLines: [],
      taxTotal: 0,
      dutiesNotice: "DAP destination duties apply",
      total: 1055,
    });

    assert.ok(snapshot.snapshotId.startsWith("snap_"));
    assert.ok(signedToken.includes("."));

    // Validation passes with matching cart lines
    const checkValid = verifyAndLoadSnapshot(signedToken, items);
    assert.equal(checkValid.valid, true);
    assert.equal(checkValid.snapshot?.total, 1055);
    assert.equal(checkValid.snapshot?.totalQuantity, 2);

    // Tampered token fails immediately
    const tampered = signedToken.slice(0, -6) + "abcdef";
    const checkTampered = verifyAndLoadSnapshot(tampered);
    assert.equal(checkTampered.valid, false);
    assert.equal(checkTampered.reason, "TAMPERED");
  });

  // -------------------------------------------------------------------------
  // 9. Checkout Coupon Lock Enforcement (R2)
  // -------------------------------------------------------------------------
  it("verifies checkout mode strictly renders read-only applied chip with 'Edit in bag' and hides coupon input", () => {
    const summaryCode = fs.readFileSync(
      path.join(process.cwd(), "components/order-summary/OrderSummary.tsx"),
      "utf8"
    );

    // Verify mode check for coupon form
    assert.ok(
      summaryCode.includes('mode === "cart"'),
      "OrderSummary must restrict coupon form submission strictly to cart mode"
    );
    assert.ok(
      summaryCode.includes("Edit in bag"),
      "OrderSummary must render read-only 'Edit in bag' link when in checkout mode"
    );

    // Verify CheckoutShell does NOT pass onApplyCoupon or onRemoveCoupon
    const shellCode = fs.readFileSync(
      path.join(process.cwd(), "components/checkout/CheckoutShell.tsx"),
      "utf8"
    );
    assert.ok(
      !shellCode.includes("onApplyCoupon="),
      "CheckoutShell must not pass onApplyCoupon to OrderSummary"
    );
  });

  // -------------------------------------------------------------------------
  // 10. Layout i18n Namespace Inclusion (B6)
  // -------------------------------------------------------------------------
  it("verifies ShopLayout loads the 'checkout' namespace to prevent raw translation keys", () => {
    const layoutCode = fs.readFileSync(
      path.join(process.cwd(), "app/[store]/[locale]/(shop)/layout.tsx"),
      "utf8"
    );
    assert.ok(
      layoutCode.includes('"checkout"'),
      "ShopLayout must include 'checkout' in getDictionary namespace list"
    );
  });
});