import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Prisma } from "@prisma/client";
import {
  calculatePricingPure,
  type PricingEngineInput,
  type CouponModelLike,
  DEFAULT_FALLBACK_RATES,
} from "../lib/checkout/pricing-engine";

// Fixed reference time for deterministic testing
const NOW = new Date("2026-11-04T12:00:00Z");

const TEST_COUNTRIES = ["IN", "US", "CA", "AE", "GB"] as const;
const TEST_CURRENCIES = ["INR", "CAD", "AED", "USD", "GBP", "EUR", "AUD"] as const;

// Realistic Atelier Rug Line Items
const sampleLines = [
  {
    id: "item_heriz_1",
    productId: "prod_heriz_serapi",
    title: "Antique Royal Heriz Silk-Wool Rug",
    collectionId: "col_masterpiece",
    categoryId: "cat_persian",
    quantity: 1,
    unitPrice: 85000, // ₹85,000 Base INR
  },
  {
    id: "item_runner_2",
    productId: "prod_kazak_runner",
    title: "Bespoke Kazak Geometric Runner",
    collectionId: "col_tribal",
    categoryId: "cat_caucasian",
    quantity: 1,
    unitPrice: 35000, // ₹35,000 Base INR
  },
];

// Low-value cart for domestic threshold test
const lowValueLines = [
  {
    id: "item_cushion_1",
    productId: "prod_kilim_cushion",
    title: "Hand-Knotted Wool Cushion Cover",
    collectionId: "col_accessories",
    categoryId: "cat_kilim",
    quantity: 1,
    unitPrice: 15000, // ₹15,000 Base INR (< ₹50,000)
  },
];

const samplePercentCoupon: CouponModelLike = {
  id: "coup_atelier15",
  code: "ATELIER15",
  type: "PERCENT",
  value: 15,
  startsAt: new Date("2026-01-01"),
  firstOrderOnly: false,
  appliesTo: "ALL",
  excludeSaleItems: false,
  stackable: true,
  isActive: true,
};

const sampleFixedCoupon: CouponModelLike = {
  id: "coup_welcome5k",
  code: "WELCOME5K",
  type: "FIXED",
  value: 5000, // ₹5,000 INR
  startsAt: new Date("2026-01-01"),
  firstOrderOnly: false,
  appliesTo: "ALL",
  excludeSaleItems: false,
  stackable: true,
  isActive: true,
};

describe("Worldwide Free Delivery & Currency Round-Trip Invariance Verification", () => {
  // =========================================================================
  // 1. Worldwide Free Delivery Verification (Owner Directive O1)
  // =========================================================================
  describe("1. Worldwide Free Delivery Policy Verification", () => {
    it("guarantees zero delivery charge for international destinations (US, CA, AE, GB)", () => {
      for (const country of ["US", "CA", "AE", "GB"] as const) {
        const res = calculatePricingPure(
          {
            lines: sampleLines,
            destinationCountry: country,
            currency: "USD",
          },
          { now: NOW }
        );

        assert.equal(res.shipping.price.toNumber(), 0, `Shipping must be 0 for ${country}`);
        assert.equal(res.shipping.priceBase.toNumber(), 0, `Base shipping must be 0 for ${country}`);
        assert.equal(res.shipping.isFree, true, `isFree must be true for ${country}`);
        assert.ok(res.shipping.name.includes("Complimentary"), "Name should indicate complimentary shipping");
      }
    });

    it("guarantees zero delivery charge for low-value domestic orders (< ₹50,000)", () => {
      const resIN = calculatePricingPure(
        {
          lines: lowValueLines,
          destinationCountry: "IN",
          currency: "INR",
        },
        { now: NOW }
      );

      assert.equal(resIN.shipping.price.toNumber(), 0, "Low-value domestic shipping must be 0");
      assert.equal(resIN.shipping.priceBase.toNumber(), 0, "Base shipping must be 0");
      assert.equal(resIN.shipping.isFree, true, "isFree must be true for domestic");
    });

    it("enforces zero delivery charge across all 5 countries x 2 coupon states x 7 currencies (70 scenarios)", () => {
      for (const country of TEST_COUNTRIES) {
        for (const couponState of ["none", "percent"] as const) {
          const coupon = couponState === "percent" ? samplePercentCoupon : undefined;
          const couponCode = coupon?.code;

          for (const currency of TEST_CURRENCIES) {
            const res = calculatePricingPure(
              {
                lines: sampleLines,
                destinationCountry: country,
                currency,
                couponCode,
              },
              { coupon, now: NOW }
            );

            assert.equal(
              res.shipping.price.toNumber(),
              0,
              `Shipping fee must be 0 for ${country} in ${currency} (coupon: ${couponState})`
            );
            assert.equal(res.shipping.isFree, true, `isFree must be true for ${country} in ${currency}`);
          }
        }
      }
    });
  });

  // =========================================================================
  // 2. Currency Round-Trip Invariance (Owner Directive O2)
  // CAD -> AED -> CAD -> USD -> CAD
  // =========================================================================
  describe("2. Currency Round-Trip Invariance (CAD -> AED -> CAD -> USD -> CAD)", () => {
    for (const country of TEST_COUNTRIES) {
      for (const couponState of ["none", "percent"] as const) {
        it(`verifies bit-exact round-trip consistency for ${country} with coupon: ${couponState}`, () => {
          const coupon = couponState === "percent" ? samplePercentCoupon : undefined;
          const couponCode = coupon?.code;

          // Step 1: Initial CAD
          const step1_CAD = calculatePricingPure(
            {
              lines: sampleLines,
              destinationCountry: country,
              currency: "CAD",
              couponCode,
            },
            { coupon, now: NOW }
          );

          // Step 2: Switch to AED
          const step2_AED = calculatePricingPure(
            {
              lines: sampleLines,
              destinationCountry: country,
              currency: "AED",
              couponCode,
            },
            { coupon, now: NOW }
          );

          // Step 3: Switch back to CAD
          const step3_CAD = calculatePricingPure(
            {
              lines: sampleLines,
              destinationCountry: country,
              currency: "CAD",
              couponCode,
            },
            { coupon, now: NOW }
          );

          // Step 4: Switch to USD
          const step4_USD = calculatePricingPure(
            {
              lines: sampleLines,
              destinationCountry: country,
              currency: "USD",
              couponCode,
            },
            { coupon, now: NOW }
          );

          // Step 5: Switch back to CAD
          const step5_CAD = calculatePricingPure(
            {
              lines: sampleLines,
              destinationCountry: country,
              currency: "CAD",
              couponCode,
            },
            { coupon, now: NOW }
          );

          // Bit-exact assertions: Step 1 CAD vs Step 3 CAD vs Step 5 CAD
          assert.equal(step1_CAD.subtotal.toString(), step3_CAD.subtotal.toString(), "Subtotal must be bit-exact (CAD -> AED -> CAD)");
          assert.equal(step1_CAD.subtotal.toString(), step5_CAD.subtotal.toString(), "Subtotal must be bit-exact (CAD -> USD -> CAD)");

          assert.equal(step1_CAD.discountTotal.toString(), step3_CAD.discountTotal.toString(), "Discount must be bit-exact (CAD -> AED -> CAD)");
          assert.equal(step1_CAD.discountTotal.toString(), step5_CAD.discountTotal.toString(), "Discount must be bit-exact (CAD -> USD -> CAD)");

          assert.equal(step1_CAD.shipping.price.toString(), "0", "Shipping must be 0");
          assert.equal(step3_CAD.shipping.price.toString(), "0", "Shipping must be 0");
          assert.equal(step5_CAD.shipping.price.toString(), "0", "Shipping must be 0");

          assert.equal(step1_CAD.total.toString(), step3_CAD.total.toString(), "Total must be bit-exact (CAD -> AED -> CAD)");
          assert.equal(step1_CAD.total.toString(), step5_CAD.total.toString(), "Total must be bit-exact (CAD -> USD -> CAD)");

          // Verify line items parity
          assert.equal(step1_CAD.lines.length, step3_CAD.lines.length);
          for (let i = 0; i < step1_CAD.lines.length; i++) {
            assert.equal(step1_CAD.lines[i].unitPrice.toString(), step3_CAD.lines[i].unitPrice.toString());
            assert.equal(step1_CAD.lines[i].lineTotal.toString(), step3_CAD.lines[i].lineTotal.toString());
          }
        });
      }
    }
  });

  // =========================================================================
  // 3. Line Item Sum Parity with Subtotal (D3 Fix Verification)
  // =========================================================================
  describe("3. Line Item Sum Parity with Subtotal", () => {
    it("ensures sum of line totals matches subtotal minus discount exactly down to the cent", () => {
      const oddLines = [
        {
          id: "item_1",
          productId: "prod_1",
          title: "Antique Royal Heriz Silk-Wool Rug",
          quantity: 1,
          unitPrice: 34999,
        },
        {
          id: "item_2",
          productId: "prod_2",
          title: "Bespoke Kazak Geometric Runner",
          quantity: 1,
          unitPrice: 45999,
        },
      ];

      for (const curr of TEST_CURRENCIES) {
        const res = calculatePricingPure(
          {
            lines: oddLines,
            destinationCountry: "CA",
            currency: curr,
          },
          { now: NOW }
        );

        let sumLines = new Prisma.Decimal(0);
        res.lines.forEach((l) => {
          sumLines = sumLines.add(l.lineTotal);
        });

        const expectedNet = res.subtotal.sub(res.discountTotal);
        assert.equal(
          sumLines.toString(),
          expectedNet.toString(),
          `Sum of lines (${sumLines.toString()}) must equal subtotal - discount (${expectedNet.toString()}) in ${curr}`
        );
      }
    });
  });

  // =========================================================================
  // 4. Checkout Variant & Currency Re-Toggle Bit-Exact Invariance
  // =========================================================================
  describe("4. Checkout Variant & Currency Re-Toggle Bit-Exact Invariance", () => {
    const variantCheckoutLines = [
      {
        id: "ci_1",
        productId: "prod_persian_heriz",
        variantId: "var_8x10_wool",
        title: "Masterpiece Heriz 8x10",
        quantity: 2,
        unitPrice: 85000, // Variant price: ₹85,000 (Base product was ₹25,000)
      },
      {
        id: "ci_2",
        productId: "prod_persian_heriz",
        variantId: "var_5x8_wool",
        title: "Masterpiece Heriz 5x8",
        quantity: 1,
        unitPrice: 25000, // Variant price: ₹25,000
      },
      {
        id: "ci_3",
        productId: "prod_kazak_runner",
        variantId: "var_runner_custom",
        title: "Kazak Runner Bespoke",
        quantity: 1,
        unitPrice: 65000, // Variant price: ₹65,000
      },
    ];

    it("verifies bit-exact invariance across CAD -> AED -> CAD -> USD -> CAD -> EUR -> CAD with multiple variants", () => {
      // Step 1: Initial CAD checkout load
      const initialCAD = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "CAD",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      // Step 2: User switches to AED
      const step2_AED = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "AED",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );
      assert.notEqual(step2_AED.total.toNumber(), initialCAD.total.toNumber(), "AED total must reflect AED exchange rate");

      // Step 3: User switches back to CAD
      const step3_CAD = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "CAD",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      // Verify bit-exact equality between Step 1 and Step 3
      assert.equal(step3_CAD.subtotal.toNumber(), initialCAD.subtotal.toNumber(), "Subtotal must return to bit-exact CAD value");
      assert.equal(step3_CAD.discountTotal.toNumber(), initialCAD.discountTotal.toNumber(), "Discount must return to bit-exact CAD value");
      assert.equal(step3_CAD.shipping.price.toNumber(), initialCAD.shipping.price.toNumber(), "Shipping must stay 0");
      assert.equal(step3_CAD.total.toNumber(), initialCAD.total.toNumber(), "Order total must return to bit-exact CAD value");

      // Verify line items equality
      assert.equal(step3_CAD.lines.length, initialCAD.lines.length);
      for (let i = 0; i < initialCAD.lines.length; i++) {
        const lineBefore = initialCAD.lines[i];
        const lineAfter = step3_CAD.lines[i];
        assert.equal(lineAfter.unitPrice.toNumber(), lineBefore.unitPrice.toNumber(), `Line ${i} unitPrice must match bit-exact`);
        assert.equal(lineAfter.lineTotal.toNumber(), lineBefore.lineTotal.toNumber(), `Line ${i} lineTotal must match bit-exact`);
        assert.equal(lineAfter.variantId, lineBefore.variantId, `Line ${i} variantId must be preserved`);
      }

      // Step 4: User switches to USD
      const step4_USD = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "USD",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      // Step 5: User switches back to CAD again
      const step5_CAD = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "CAD",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      assert.equal(step5_CAD.total.toNumber(), initialCAD.total.toNumber(), "Round-trip USD -> CAD must return to bit-exact CAD total");

      // Step 6: User switches to EUR
      const step6_EUR = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "EUR",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      // Step 7: Final switch back to CAD
      const step7_CAD = calculatePricingPure(
        {
          lines: variantCheckoutLines,
          destinationCountry: "CA",
          currency: "CAD",
          couponCode: "ATELIER15",
        },
        { coupon: samplePercentCoupon, now: NOW }
      );

      assert.equal(step7_CAD.total.toNumber(), initialCAD.total.toNumber(), "Round-trip EUR -> CAD must return to bit-exact CAD total");
      assert.equal(step7_CAD.subtotal.toNumber(), initialCAD.subtotal.toNumber(), "Round-trip EUR -> CAD must return to bit-exact CAD subtotal");
    });
  });
});

