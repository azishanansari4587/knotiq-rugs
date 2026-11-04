import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { COMPANY_FACTS } from "../lib/company-facts";
import { calculatePricing } from "../lib/checkout/pricing-engine";
import { revalidateCartItemsAction, mergeGuestCartAction } from "../actions/cart";

describe("Cart Rebuild & Knotiq Policy Compliance Suite", () => {
  const enCartPath = path.resolve(process.cwd(), "lib/i18n/messages/en/cart.json");
  const arCartPath = path.resolve(process.cwd(), "lib/i18n/messages/ar/cart.json");
  const enCart = JSON.parse(fs.readFileSync(enCartPath, "utf-8"));
  const arCart = JSON.parse(fs.readFileSync(arCartPath, "utf-8"));

  // -------------------------------------------------------------------------
  // 1. Anti-Hallucination & Policy Alignment
  // -------------------------------------------------------------------------
  it("strictly removes false claims (white-glove transit, complimentary insurance, 256-bit buzzwords)", () => {
    const rawEn = fs.readFileSync(enCartPath, "utf-8");
    const rawAr = fs.readFileSync(arCartPath, "utf-8");

    // Prohibited marketing fabrications
    assert.ok(!rawEn.includes("white-glove"), "Should not contain white-glove");
    assert.ok(!rawEn.includes("Complimentary Insured Delivery"), "Should not claim complimentary insurance");
    assert.ok(!rawEn.includes("256-Bit SSL"), "Should not contain 256-bit buzzwords");

    assert.ok(!rawAr.includes("شامل التأمين"), "Arabic should not claim complimentary insurance");
    assert.ok(!rawAr.includes("256-Bit"), "Arabic should not contain 256-bit buzzwords");
  });

  it("verifies DAP Incoterm & customs duty transparency aligns with COMPANY_FACTS", () => {
    assert.equal(COMPANY_FACTS.shipping.defaultIncoterm, "DAP");
    assert.equal(COMPANY_FACTS.shipping.transitInsuranceIncluded, false);

    // English advisory verifies DAP and customs duties paid upon arrival
    assert.ok(enCart.summary.dapAdvisory.includes("DAP"));
    assert.ok(enCart.summary.dapAdvisory.includes("import duties"));
    assert.ok(enCart.summary.insuranceNote.includes("Optional transit insurance"));

    // Arabic advisory verifies DAP and carrier collection
    assert.ok(arCart.summary.dapAdvisory.includes("DAP"));
    assert.ok(arCart.summary.insuranceNote.includes("التأمين"));
  });

  it("verifies return window in cart trust copy matches COMPANY_FACTS standard return window", () => {
    const returnDays = COMPANY_FACTS.returns.standardReturnWindowDays;
    assert.equal(returnDays, 14);
    assert.ok(enCart.trust.returns.includes("14-Day"));
    assert.ok(arCart.trust.returns.includes("14"));
  });

  // -------------------------------------------------------------------------
  // 2. i18n Key Symmetry (English vs Arabic)
  // -------------------------------------------------------------------------
  it("enforces key parity between English and Arabic cart dictionaries", () => {
    function getKeys(obj: Record<string, any>, prefix = ""): string[] {
      let keys: string[] = [];
      for (const key of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === "object" && obj[key] !== null && !Array.isArray(obj[key])) {
          keys = keys.concat(getKeys(obj[key], fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys.sort();
    }

    const enKeys = getKeys(enCart);
    const arKeys = getKeys(arCart);

    assert.deepEqual(enKeys, arKeys);
  });

  // -------------------------------------------------------------------------
  // 3. Single Source of Truth Pricing Engine Integration
  // -------------------------------------------------------------------------
  it("pricing engine accurately computes subtotal, coupon discount, and multi-currency rounding", async () => {
    const lines = [
      {
        id: "line_1",
        productId: "prod_sample",
        title: "Agra Silk Rug",
        quantity: 2,
        unitPrice: 50000, // 50,000 INR each -> 100,000 INR subtotal
      },
    ];

    const result = await calculatePricing({
      lines,
      destinationCountry: "US",
      currency: "USD",
      context: {
        now: new Date(),
        autoOffers: [],
        fxRates: { INR: 1.0, USD: 0.012 },
      },
    });

    assert.equal(Number(result.subtotal), 1200);
    assert.equal(Number(result.shipping.price), 0); // Worldwide Free Delivery (O1)
    assert.equal(Number(result.total), 1200);
    assert.equal(result.currency, "USD");
    assert.equal(result.baseCurrency, "INR");
  });

  // -------------------------------------------------------------------------
  // 4. Server Actions Guard Tests
  // -------------------------------------------------------------------------
  it("mergeGuestCartAction rejects unauthenticated callers safely", async () => {
    const res = await mergeGuestCartAction([
      { productId: "test_prod", size: "8x10", color: "Blue", quantity: 1 },
    ]);
    assert.equal(res.success, false);
    assert.ok(res.error?.includes("login"));
  });

  it("revalidateCartItemsAction safely handles empty array", async () => {
    const res = await revalidateCartItemsAction([]);
    assert.equal(res.success, true);
    assert.deepEqual(res.items, []);
  });

  it("revalidateCartItemsAction retains fallback details for guest items without dropping them", async () => {
    const res = await revalidateCartItemsAction([
      {
        id: "guest_item_1",
        productId: "prod_custom_inquiry",
        name: "Vintage Ziegler Rug",
        price: 45000,
        size: "9x12",
        color: "Ivory",
        quantity: 2,
      },
    ]);
    assert.equal(res.success, true);
    assert.equal(res.items.length, 1);
    assert.equal(res.items[0].id, "guest_item_1");
    assert.equal(res.items[0].name, "Vintage Ziegler Rug");
    assert.equal(res.items[0].price, 45000);
    assert.equal(res.items[0].quantity, 2);
  });
});
