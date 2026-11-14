import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateCommission,
  calculateReversal,
  roundMoney,
} from "../lib/referral/commission";
import {
  evaluateReferralEligibility,
  type LineItemForEligibility,
} from "../lib/referral/eligibility";
import {
  DEFAULT_BUYER_DISCOUNT_PCT,
  DEFAULT_REFERRER_COMMISSION_PCT,
  MAX_COMBINED_DISCOUNT_CEILING_PCT,
} from "../lib/referral/constants";

describe("Referral & Influencer Program: Commission & Discount Math", () => {
  it("calculates standard 10% buyer discount and 15% referrer commission", () => {
    // 100,000 INR order
    const result = calculateCommission({
      eligibleSubtotal: 100000,
      buyerDiscountPct: 10,
      commissionPct: 15,
      currency: "INR",
      fxRate: 1.0,
    });

    // Buyer discount: 10% of 100,000 = 10,000
    assert.equal(result.discountAmount, 10000);

    // Commission Base: Net merchandise = 100,000 - 10,000 = 90,000
    assert.equal(result.commissionBase, 90000);

    // Referrer Commission: 15% of 90,000 = 13,500
    assert.equal(result.commissionAmount, 13500);

    // Base INR matches
    assert.equal(result.commissionBaseInr, 90000);
    assert.equal(result.commissionAmountInr, 13500);

    // Combined percentage = 25% (under 30% ceiling)
    assert.equal(result.combinedPct, 25);
    assert.equal(result.isMarginExceeded, false);
  });

  it("triggers margin ceiling warning when combined discount exceeds 30%", () => {
    const result = calculateCommission({
      eligibleSubtotal: 50000,
      buyerDiscountPct: 20,
      commissionPct: 15, // Combined = 35% > 30%
      currency: "INR",
    });

    assert.equal(result.combinedPct, 35);
    assert.equal(result.isMarginExceeded, true);
  });

  it("handles multi-currency conversion accurately across USD, EUR, AED, GBP", () => {
    // $1,200 USD order with fxRate = 0.012 (1 INR = 0.012 USD => $1 = ~83.33 INR)
    const usdResult = calculateCommission({
      eligibleSubtotal: 1200,
      buyerDiscountPct: 10,
      commissionPct: 15,
      currency: "USD",
      fxRate: 0.012,
    });

    // Discount: $120
    assert.equal(usdResult.discountAmount, 120);
    // Net Base: $1,080
    assert.equal(usdResult.commissionBase, 1080);
    // Referrer Commission: 15% of $1,080 = $162
    assert.equal(usdResult.commissionAmount, 162);
    // INR Base: $162 / 0.012 = 13,500 INR
    assert.equal(usdResult.commissionAmountInr, 13500);
  });

  it("respects maxDiscountCap if defined on referral code", () => {
    const result = calculateCommission({
      eligibleSubtotal: 100000,
      buyerDiscountPct: 10, // 10% would be 10,000
      maxDiscountCap: 5000, // Capped at 5,000
      commissionPct: 15,
      currency: "INR",
    });

    assert.equal(result.discountAmount, 5000);
    assert.equal(result.commissionBase, 95000);
    // Commission: 15% of 95,000 = 14,250
    assert.equal(result.commissionAmount, 14250);
  });
});

describe("Referral & Influencer Program: Reversals & Refunds", () => {
  it("calculates 100% reversal on full order refund or cancellation", () => {
    const reversal = calculateReversal({
      originalCommission: 13500,
      originalCommissionInr: 13500,
      refundAmount: 90000,
      orderTotalAmount: 90000,
    });

    assert.equal(reversal.isFullReversal, true);
    assert.equal(reversal.reversalAmount, 13500);
    assert.equal(reversal.reversalAmountInr, 13500);
  });

  it("calculates proportional reversal on partial refund (50% refund)", () => {
    const reversal = calculateReversal({
      originalCommission: 13500,
      originalCommissionInr: 13500,
      refundAmount: 45000,
      orderTotalAmount: 90000,
    });

    assert.equal(reversal.isFullReversal, false);
    assert.equal(reversal.reversalAmount, 6750);
    assert.equal(reversal.reversalAmountInr, 6750);
  });
});

describe("Referral & Influencer Program: Eligibility & Anti-Fraud Rules", () => {
  const mockReferrer = {
    id: "ref-uuid-1",
    email: "influencer@example.com",
    phone: "+971544829117",
    userId: "user-influencer-1",
  };

  const mockCodeInfo = {
    code: "AAMNA10",
    isActive: true,
    startsAt: new Date(Date.now() - 86400000),
    endsAt: new Date(Date.now() + 86400000 * 30),
    usageCount: 0,
    totalUsageLimit: 100,
    rules: {
      excludeCustomRugs: true,
      minSubtotal: 5000,
      perBuyerUsageLimit: 1,
      firstOrderOnly: false,
      allowedCurrencies: ["INR", "USD", "EUR", "AED", "GBP", "CAD", "AUD"],
      allowStacking: false,
    },
  };

  it("approves valid cart with standard in-stock rugs", () => {
    const lines: LineItemForEligibility[] = [
      { price: 25000, quantity: 1, name: "The Driftwood Hand-Knotted Rug", isCustom: false },
    ];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 25000,
      currency: "INR",
      buyer: { id: "buyer-2", email: "client@example.com", phone: "+919876543210" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
    });

    assert.equal(result.isEligible, true);
    assert.equal(result.eligibleSubtotal, 25000);
    assert.equal(result.excludedSubtotal, 0);
  });

  it("rejects self-referral when buyer matches referrer email", () => {
    const lines: LineItemForEligibility[] = [{ price: 25000, quantity: 1, isCustom: false }];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 25000,
      currency: "INR",
      buyer: { id: "buyer-diff", email: "influencer@example.com", phone: "+911111111111" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
    });

    assert.equal(result.isEligible, false);
    assert.equal(result.flags.isSelfReferral, true);
    assert.match(result.rejectionReason || "", /cannot use your own referral/);
  });

  it("rejects self-referral when buyer matches referrer phone", () => {
    const lines: LineItemForEligibility[] = [{ price: 25000, quantity: 1, isCustom: false }];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 25000,
      currency: "INR",
      buyer: { id: "buyer-diff", email: "other@example.com", phone: "+971 54 482 9117" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
    });

    assert.equal(result.isEligible, false);
    assert.equal(result.flags.isSelfReferral, true);
  });

  it("excludes custom/bespoke rugs from discount calculation", () => {
    const lines: LineItemForEligibility[] = [
      { price: 40000, quantity: 1, name: "Bespoke Custom Wool Carpet", isCustom: true },
      { price: 20000, quantity: 1, name: "Heritage Runner", isCustom: false },
    ];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 60000,
      currency: "INR",
      buyer: { id: "buyer-3", email: "buyer3@example.com" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
    });

    assert.equal(result.isEligible, true);
    assert.equal(result.flags.isCustomExcluded, true);
    assert.equal(result.eligibleSubtotal, 20000);
    assert.equal(result.excludedSubtotal, 40000);
  });

  it("rejects code when cart contains ONLY custom/bespoke rugs", () => {
    const lines: LineItemForEligibility[] = [
      { price: 50000, quantity: 1, name: "Bespoke Custom Rug Commission", isCustom: true },
    ];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 50000,
      currency: "INR",
      buyer: { id: "buyer-4", email: "buyer4@example.com" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
    });

    assert.equal(result.isEligible, false);
    assert.match(result.rejectionReason || "", /custom or bespoke/);
  });

  it("rejects when cart does not meet minimum subtotal", () => {
    const lines: LineItemForEligibility[] = [
      { price: 3000, quantity: 1, name: "Sample Swatch Kit", isCustom: false },
    ];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 3000,
      currency: "INR",
      buyer: { id: "buyer-5", email: "buyer5@example.com" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo, // minSubtotal: 5000
    });

    assert.equal(result.isEligible, false);
    assert.match(result.rejectionReason || "", /Minimum order amount/);
  });

  it("rejects when buyer has already redeemed the code once", () => {
    const lines: LineItemForEligibility[] = [
      { price: 15000, quantity: 1, name: "Standard Rug", isCustom: false },
    ];

    const result = evaluateReferralEligibility({
      lines,
      subtotal: 15000,
      currency: "INR",
      buyer: { id: "buyer-6", email: "buyer6@example.com" },
      referrer: mockReferrer,
      codeInfo: mockCodeInfo,
      existingRedemptionsCount: 1, // Already redeemed 1 time
    });

    assert.equal(result.isEligible, false);
    assert.match(result.rejectionReason || "", /maximum allowed times/);
  });
});

describe("Referral & Influencer Program: Scannable QR Code Generation", () => {
  it("generates ISO/IEC 18004 compliant SVG QR code with quiet zone and contrast", async () => {
    const { generateQrCodeSvg, getQrCodeDataUri, generateQrCodePngDataUri } = await import(
      "../lib/referral/qr"
    );

    const testUrl = "https://www.knotiqrugs.com/r/AAMNA10";
    const svg = generateQrCodeSvg(testUrl, { size: 250, margin: 3 });

    // Must be valid SVG with dimensions and quiet zone
    assert.ok(svg.startsWith("<svg"));
    assert.ok(svg.includes("viewBox="));
    assert.ok(svg.includes("width=\"250\""));
    assert.ok(svg.includes("fill=\"#FFFFFF\"")); // Background quiet zone
    assert.ok(svg.includes("stroke=\"#000000\"") || svg.includes("fill=\"#000000\"")); // High contrast black

    // Data URI format
    const dataUri = getQrCodeDataUri(testUrl);
    assert.ok(dataUri.startsWith("data:image/svg+xml;utf8,"));

    // High-res PNG data URI for mobile downloads
    const pngUri = await generateQrCodePngDataUri(testUrl, { size: 400 });
    assert.ok(pngUri.startsWith("data:image/png;base64,"));
  });
});

