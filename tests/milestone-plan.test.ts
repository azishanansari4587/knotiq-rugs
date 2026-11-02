import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  calculateMilestoneStages,
} from "../lib/milestone-plan/calculator";
import {
  checkMilestoneEligibility,
} from "../lib/milestone-plan/eligibility";
import {
  verifyDispatchAllowed,
} from "../lib/milestone-plan/service";
import {
  MILESTONE_PLAN_TYPE,
  MILESTONE_PLAN_STATUS,
  INSTALLMENT_STATUS,
  DISPATCH_BLOCKED_REASON,
  DEFAULT_PAYMENT_LINK_VALIDITY_DAYS,
  DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY,
  MIN_ORDER_AMOUNT_USD,
  MAX_ORDER_AMOUNT_USD,
} from "../lib/milestone-plan/constants";

describe("Milestone Payment Plan — Zero-Drift Mathematical Engine", () => {
  test("calculates exact integer cents and guarantees stage1 + stage2 + stage3 === totalCents ($1,299.99)", () => {
    const totalAmount = 1299.99;
    const result = calculateMilestoneStages({ totalAmount, currency: "USD" });

    assert.equal(result.totalCents, 129999);
    assert.equal(result.currency, "USD");
    assert.equal(result.stages.length, 3);

    const [s1, s2, s3] = result.stages;

    assert.equal(s1.stage, 1);
    assert.equal(s1.percent, 50);
    assert.equal(s1.amountCents, 64999);
    assert.equal(s1.amountDecimal, 649.99);

    assert.equal(s2.stage, 2);
    assert.equal(s2.percent, 40);
    assert.equal(s2.amountCents, 51999);
    assert.equal(s2.amountDecimal, 519.99);

    assert.equal(s3.stage, 3);
    assert.equal(s3.percent, 10);
    assert.equal(s3.amountCents, 13001);
    assert.equal(s3.amountDecimal, 130.01);

    // ZERO DRIFT INVARIANT
    assert.equal(s1.amountCents + s2.amountCents + s3.amountCents, result.totalCents);
    assert.equal(
      Math.round((s1.amountDecimal + s2.amountDecimal + s3.amountDecimal) * 100),
      result.totalCents
    );
  });

  test("allocates remainder to Stage 3 on odd cent amounts ($1,000.01)", () => {
    const totalAmount = 1000.01;
    const result = calculateMilestoneStages({ totalAmount, currency: "USD" });

    assert.equal(result.totalCents, 100001);
    const [s1, s2, s3] = result.stages;

    assert.equal(s1.amountCents, 50000);
    assert.equal(s2.amountCents, 40000);
    assert.equal(s3.amountCents, 10001);

    assert.equal(s1.amountCents + s2.amountCents + s3.amountCents, 100001);
  });

  test("accurately calculates INR domestic amounts in paise (₹75,000.00)", () => {
    const totalAmount = 75000;
    const result = calculateMilestoneStages({ totalAmount, currency: "INR" });

    assert.equal(result.totalCents, 7500000); // 75,000 * 100 paise
    const [s1, s2, s3] = result.stages;

    assert.equal(s1.amountCents, 3750000);
    assert.equal(s1.amountDecimal, 37500);

    assert.equal(s2.amountCents, 3000000);
    assert.equal(s2.amountDecimal, 30000);

    assert.equal(s3.amountCents, 750000);
    assert.equal(s3.amountDecimal, 7500);

    assert.equal(s1.amountCents + s2.amountCents + s3.amountCents, 7500000);
  });

  test("handles zero-decimal currencies properly (e.g. JPY 150,000)", () => {
    const totalAmount = 150000;
    const result = calculateMilestoneStages({ totalAmount, currency: "JPY" });

    assert.equal(result.totalCents, 150000);
    const [s1, s2, s3] = result.stages;

    assert.equal(s1.amountCents, 75000);
    assert.equal(s2.amountCents, 60000);
    assert.equal(s3.amountCents, 15000);

    assert.equal(s1.amountCents + s2.amountCents + s3.amountCents, 150000);
  });
});

describe("Milestone Payment Plan — Invariant Eligibility Checks", () => {
  const eligibleItem = {
    id: "item_1",
    productId: "prod_1",
    productName: "Oushak Heritage Hand-Knotted Wool Rug",
    variantId: "var_1",
    size: "8 x 10 ft (240 x 300 cm)",
    isCustomSize: false,
    categorySlug: "hand-knotted",
  };

  test("approves standard catalog rug for authenticated retail user within bounds", async () => {
    const res = await checkMilestoneEligibility({
      userId: "usr_valid_retail_123",
      cartItems: [eligibleItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 1800,
    });

    assert.equal(res.eligible, true);
    assert.equal(res.reason, undefined);
  });

  test("strictly rejects guest users (session required for installment tracking)", async () => {
    const res = await checkMilestoneEligibility({
      userId: null,
      cartItems: [eligibleItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 1800,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /registered customer account is required/i);
  });

  test("strictly rejects custom dimensions / bespoke sizes", async () => {
    const customItem = {
      ...eligibleItem,
      size: "Custom Sized 9.5 x 13.2 ft",
      isCustomSize: true,
    };

    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [customItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 2400,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /catalog-standard sizes/i);
  });

  test("strictly rejects swatches strike-offs and sample products", async () => {
    const swatchItem = {
      ...eligibleItem,
      productName: "Physical Wool Strike-off Swatch Sample",
      categorySlug: "swatches",
    };

    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [swatchItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 600,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /sample.*swatch|swatches/i);
  });

  test("strictly rejects Room Preview ($2) consultations", async () => {
    const roomPreviewItem = {
      ...eligibleItem,
      productName: "Room Preview Service Consultation",
      categorySlug: "room-preview",
    };

    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [roomPreviewItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 600,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /services.*cannot be placed on an installment plan|service/i);
  });

  test("approves small standard catalog rug sizes under $500 (e.g. 2x3 or 3x5 for $180)", async () => {
    const smallStandardItem = {
      ...eligibleItem,
      size: "2 x 3 ft (60 x 90 cm)",
    };

    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [smallStandardItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 180,
    });

    assert.equal(res.eligible, true);
    assert.equal(res.reason, undefined);
  });

  test("strictly rejects sample swatches by variant size (e.g. Sample - 1.5 x 1.5)", async () => {
    const sampleSizeItem = {
      ...eligibleItem,
      productName: "Serapi Heritage Hand-Knotted Rug",
      size: "Sample - 1.5 x 1.5",
    };

    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [sampleSizeItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 35,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /sample.*swatch/i);
  });

  test("strictly rejects orders below explicit admin minimum floor when configured in settings", async () => {
    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [eligibleItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 350,
      settings: {
        milestoneMinOrderUsd: 500,
      },
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /minimum order value/i);
  });

  test("strictly rejects orders above maximum ceiling ($15,000 USD equivalent)", async () => {
    const res = await checkMilestoneEligibility({
      userId: "usr_123",
      cartItems: [eligibleItem],
      destinationCountry: "US",
      currency: "USD",
      totalAmount: 18500,
    });

    assert.equal(res.eligible, false);
    assert.match(res.reason!, /exceeds the maximum threshold/i);
  });
});

describe("Milestone Payment Plan — Dispatch Guard & Protocol Constants", () => {
  test("constants reflect documented policy values", () => {
    assert.equal(DEFAULT_PAYMENT_LINK_VALIDITY_DAYS, 14);
    assert.equal(DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY, 7);
    assert.equal(MIN_ORDER_AMOUNT_USD, 0);
    assert.equal(MAX_ORDER_AMOUNT_USD, 15000);
    assert.match(DISPATCH_BLOCKED_REASON, /Stage 2.*must be completed before.*dispatch/i);
  });
});
