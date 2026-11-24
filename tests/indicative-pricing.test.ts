import test, { describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { IndicativePricingBlock } from "../components/trade/IndicativePricingBlock";
import { COMPANY_FACTS } from "../lib/company-facts";

describe("D5: Indicative Pricing Slot — Gated Rendering", () => {
  let originalPricing: typeof COMPANY_FACTS.wholesale.indicativePricing;

  beforeEach(() => {
    originalPricing = COMPANY_FACTS.wholesale.indicativePricing;
  });

  afterEach(() => {
    COMPANY_FACTS.wholesale.indicativePricing = originalPricing;
  });

  test("ships with indicativePricing: null by default", () => {
    assert.equal(COMPANY_FACTS.wholesale.indicativePricing, null);
  });

  test("IndicativePricingBlock returns null when indicativePricing is null", () => {
    COMPANY_FACTS.wholesale.indicativePricing = null;
    const element = IndicativePricingBlock();
    assert.equal(element, null);
  });

  test("IndicativePricingBlock renders component tree when indicativePricing is populated", () => {
    COMPANY_FACTS.wholesale.indicativePricing = {
      currency: "$",
      handKnottedPerSqFt: "45 – 85",
      handTuftedPerSqFt: "18 – 35",
      flatWeavePerSqFt: "12 – 22",
      notes: "FOB Nhava Sheva / Mumbai port; minimum order quantities apply.",
    };

    const element = IndicativePricingBlock();
    assert.notEqual(element, null);
    assert.equal(typeof element, "object");
    assert.equal((element as any).type, "section");
  });
});
