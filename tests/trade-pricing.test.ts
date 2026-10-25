import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateTradeTierPrice,
  generateVolumeBreakTable,
  calculateCustomRugQuote,
  validatePriceTamper,
  calculateIncotermPrice,
  type VolumeBreakConfig,
} from "../lib/trade-pricing";

describe("Phase 8: Trade Pricing, Tier Discount & Volume Break Unit Tests", () => {
  // Test Tier Fixtures
  const designerTier = {
    name: "Interior Designer",
    discountPercent: 20.0,
    priceMultiplier: 0.8,
  };

  const architectTierWithVolumeBreaks = {
    name: "Architectural Specifier",
    discountPercent: 25.0,
    priceMultiplier: 0.75,
    volumeBreaks: [
      { minQuantity: 5, discountPercent: 30.0, priceMultiplier: 0.7 },
      { minQuantity: 10, discountPercent: 35.0, priceMultiplier: 0.65 },
      { minQuantity: 25, discountPercent: 40.0, priceMultiplier: 0.6 },
    ] as VolumeBreakConfig[],
  };

  const showroomTier = {
    name: "High-End Showroom Stockist",
    discountPercent: 35.0,
    priceMultiplier: 0.65,
  };

  describe("1. Baseline Tier Discount Calculations", () => {
    it("should calculate correct trade unit price and savings for Designer tier (20%)", () => {
      const retailPrice = 1200;
      const res = calculateTradeTierPrice({
        retailPrice,
        quantity: 1,
        tier: designerTier,
      });

      assert.equal(res.hasTradeAccess, true);
      assert.equal(res.unitRetailPrice, 1200);
      assert.equal(res.unitTradePrice, 960); // 1200 * 0.8
      assert.equal(res.effectiveDiscountPercent, 20);
      assert.equal(res.lineRetailTotal, 1200);
      assert.equal(res.lineTradeTotal, 960);
      assert.equal(res.totalSavings, 240);
      assert.equal(res.appliedVolumeBreak, null);
    });

    it("should calculate correct trade price for Architect tier (25%) on single unit", () => {
      const retailPrice = 2400;
      const res = calculateTradeTierPrice({
        retailPrice,
        quantity: 1,
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(res.unitTradePrice, 1800); // 2400 * 0.75
      assert.equal(res.effectiveDiscountPercent, 25);
      assert.equal(res.totalSavings, 600);
    });

    it("should honor custom account discount override over tier defaults", () => {
      const retailPrice = 1000;
      const res = calculateTradeTierPrice({
        retailPrice,
        quantity: 1,
        tier: designerTier, // 20%
        customDiscountPercent: 28.0, // Special account contract: 28%
      });

      assert.equal(res.effectiveDiscountPercent, 28);
      assert.equal(res.unitTradePrice, 720); // 1000 * (1 - 0.28)
      assert.equal(res.totalSavings, 280);
    });

    it("should return full retail without trade access when tier is missing or unassigned", () => {
      const retailPrice = 1500;
      const res = calculateTradeTierPrice({
        retailPrice,
        quantity: 2,
        tier: null,
      });

      assert.equal(res.hasTradeAccess, false);
      assert.equal(res.unitTradePrice, 1500);
      assert.equal(res.lineTradeTotal, 3000);
      assert.equal(res.totalSavings, 0);
    });
  });

  describe("2. Volume Break Threshold & Boundary Testing", () => {
    it("should maintain baseline 25% for quantity 4 (just below 5 threshold)", () => {
      const res = calculateTradeTierPrice({
        retailPrice: 2000,
        quantity: 4,
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(res.effectiveDiscountPercent, 25);
      assert.equal(res.unitTradePrice, 1500); // 2000 * 0.75
      assert.equal(res.lineTradeTotal, 6000); // 1500 * 4
      assert.equal(res.appliedVolumeBreak, null);
    });

    it("should trigger 30% volume break at exact boundary quantity 5", () => {
      const res = calculateTradeTierPrice({
        retailPrice: 2000,
        quantity: 5,
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(res.effectiveDiscountPercent, 30);
      assert.equal(res.unitTradePrice, 1400); // 2000 * 0.7
      assert.equal(res.lineTradeTotal, 7000); // 1400 * 5
      assert.notEqual(res.appliedVolumeBreak, null);
      assert.equal(res.appliedVolumeBreak?.minQuantity, 5);
      assert.equal(res.totalSavings, 3000); // (2000 * 5) - 7000
    });

    it("should trigger 35% volume break at exact boundary quantity 10", () => {
      const res = calculateTradeTierPrice({
        retailPrice: 2000,
        quantity: 10,
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(res.effectiveDiscountPercent, 35);
      assert.equal(res.unitTradePrice, 1300); // 2000 * 0.65
      assert.equal(res.lineTradeTotal, 13000);
      assert.equal(res.appliedVolumeBreak?.minQuantity, 10);
    });

    it("should trigger highest 40% volume break for hospitality order of 50 units", () => {
      const res = calculateTradeTierPrice({
        retailPrice: 2000,
        quantity: 50,
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(res.effectiveDiscountPercent, 40);
      assert.equal(res.unitTradePrice, 1200); // 2000 * 0.6
      assert.equal(res.lineTradeTotal, 60000); // 1200 * 50
      assert.equal(res.appliedVolumeBreak?.minQuantity, 25);
      assert.equal(res.totalSavings, 40000); // 100000 - 60000
    });

    it("should generate clean volume break comparison table for procurement teams", () => {
      const table = generateVolumeBreakTable(1000, architectTierWithVolumeBreaks);
      assert.equal(table.length, 6);

      // Qty 1 -> 25% ($750)
      assert.equal(table[0].quantity, 1);
      assert.equal(table[0].unitPrice, 750);
      assert.equal(table[0].isVolumeBreakApplied, false);

      // Qty 5 -> 30% ($700)
      assert.equal(table[1].quantity, 5);
      assert.equal(table[1].unitPrice, 700);
      assert.equal(table[1].isVolumeBreakApplied, true);

      // Qty 10 -> 35% ($650)
      assert.equal(table[2].quantity, 10);
      assert.equal(table[2].unitPrice, 650);
      assert.equal(table[2].isVolumeBreakApplied, true);

      // Qty 25 -> 40% ($600)
      assert.equal(table[3].quantity, 25);
      assert.equal(table[3].unitPrice, 600);
      assert.equal(table[3].isVolumeBreakApplied, true);
    });
  });

  describe("3. Custom Rug Area & Multi-Factor Calculations", () => {
    it("should calculate rectangular 8x10 Hand-Knotted New Zealand Wool rug with 25% trade discount", () => {
      const quote = calculateCustomRugQuote({
        lengthFt: 10,
        widthFt: 8,
        shape: "RECTANGLE",
        craft: "HAND_KNOTTED",
        material: "NEW_ZEALAND_WOOL",
        baseRatePerSqFt: 50,
        tierDiscountPercent: 25,
      });

      assert.equal(quote.dimensions.areaSqFt, 80);
      assert.equal(quote.dimensions.areaSqM, 7.43); // 80 * 0.092903
      // retailPerSqFt = 50 * 1.35 * 1.15 = 77.625 -> 78
      assert.equal(quote.retailPerSqFt, 78);
      assert.equal(quote.retailEstimate, 78 * 80); // 6240
      assert.equal(quote.tradeDiscountPercent, 25);
      // tradeEstimate = 6240 * 0.75 = 4680
      assert.equal(quote.tradeEstimate, 4680);
      assert.equal(quote.tradeSavings, 1560);
    });

    it("should calculate round 8ft diameter Pure Silk custom rug", () => {
      const quote = calculateCustomRugQuote({
        lengthFt: 8,
        widthFt: 8,
        shape: "ROUND",
        craft: "HAND_KNOTTED",
        material: "PURE_SILK",
        baseRatePerSqFt: 60,
        tierDiscountPercent: 30,
      });

      // Area = PI * 4^2 = 50.27 sq ft
      assert.equal(quote.dimensions.areaSqFt, 50.27);
      // craft multiplier 1.35, silk multiplier 1.85 -> 60 * 1.35 * 1.85 = 149.85 -> 150
      assert.equal(quote.retailPerSqFt, 150);
      assert.ok(quote.tradeEstimate > 0);
      assert.equal(quote.tradeDiscountPercent, 30);
    });

    it("should handle runner dimensions (2.5ft x 14ft)", () => {
      const quote = calculateCustomRugQuote({
        lengthFt: 14,
        widthFt: 2.5,
        shape: "RUNNER",
        craft: "FLATWEAVE",
        material: "JUTE",
        baseRatePerSqFt: 30,
        tierDiscountPercent: 20,
      });

      assert.equal(quote.dimensions.areaSqFt, 35); // 14 * 2.5
      assert.ok(quote.tradeEstimate > 0);
    });
  });

  describe("4. Price-Tamper Defense Engine", () => {
    it("should accept valid matching unit price", () => {
      const check = validatePriceTamper({
        claimedUnitPrice: 960,
        dbRetailPrice: 1200,
        tier: designerTier, // 20% -> 960
      });

      assert.equal(check.isAuthentic, true);
      assert.equal(check.divergence, 0);
      assert.equal(check.authoritativeUnitPrice, 960);
    });

    it("should detect and reject client price-tampering attempt ($100 on $960 rug)", () => {
      const check = validatePriceTamper({
        claimedUnitPrice: 100, // Client hacked DOM / payload to submit $100
        dbRetailPrice: 1200,
        tier: designerTier, // Genuine trade price is $960
      });

      assert.equal(check.isAuthentic, false);
      assert.equal(check.authoritativeUnitPrice, 960);
      assert.equal(check.claimedUnitPrice, 100);
      assert.equal(check.divergence, 860);
    });

    it("should reject client tampering that claims higher volume break than actual quantity", () => {
      const check = validatePriceTamper({
        claimedUnitPrice: 1200, // Claiming 40% bracket price for single unit
        dbRetailPrice: 2000,
        quantity: 1, // Quantity is only 1! Should be 25% -> $1500
        tier: architectTierWithVolumeBreaks,
      });

      assert.equal(check.isAuthentic, false);
      assert.equal(check.authoritativeUnitPrice, 1500);
      assert.equal(check.divergence, 300);
    });
  });

  describe("5. International Incoterms (FOB, CFR, CIF, DDP)", () => {
    const baseFob = 10000;

    it("should calculate FOB with zero added freight and insurance", () => {
      const inc = calculateIncotermPrice({
        baseFobPrice: baseFob,
        incoterm: "FOB",
        destinationCountry: "United States",
      });

      assert.equal(inc.incoterm, "FOB");
      assert.equal(inc.totalCommercialAmount, 10000);
      assert.equal(inc.freightAmount, 0);
      assert.equal(inc.insuranceAmount, 0);
    });

    it("should calculate CIF adding sea freight and marine transit insurance", () => {
      const inc = calculateIncotermPrice({
        baseFobPrice: baseFob,
        incoterm: "CIF",
        destinationCountry: "United Kingdom",
        freightEstimate: 600,
        insuranceRatePercent: 0.6,
      });

      assert.equal(inc.incoterm, "CIF");
      assert.equal(inc.freightAmount, 600);
      assert.equal(inc.insuranceAmount, 60); // 10000 * 0.006 = 60
      assert.equal(inc.totalCommercialAmount, 10660);
    });

    it("should calculate DDP door delivery with customs tariffs and clearance brokerage", () => {
      const inc = calculateIncotermPrice({
        baseFobPrice: baseFob,
        incoterm: "DDP",
        destinationCountry: "United Arab Emirates",
        freightEstimate: 450,
        insuranceRatePercent: 0.6, // 60
        dutyRatePercent: 5.0, // 5% of (10000 + 450 + 60) = 525.5 -> 526 + 75 admin fee
      });

      assert.equal(inc.incoterm, "DDP");
      assert.equal(inc.freightAmount, 450);
      assert.equal(inc.insuranceAmount, 60);
      assert.ok(inc.customsDutyAmount > 500);
      assert.equal(inc.totalCommercialAmount, baseFob + inc.freightAmount + inc.insuranceAmount + inc.customsDutyAmount);
    });
  });
});
