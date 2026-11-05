import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { convertOrderAmountToINR } from "../lib/currency/fx";

describe("Admin Dashboard — Multi-Currency Revenue Conversion Tests", () => {
  const mockRates = {
    INR: 1.0,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0094,
    AED: 0.044,
    CAD: 0.016,
    AUD: 0.018,
    JPY: 1.85,
  };

  test("leaves native INR orders untouched at 1:1 base", () => {
    const inrOrder = {
      totalAmount: 185000,
      currency: "INR",
      fxRate: 1.0,
    };
    const converted = convertOrderAmountToINR(inrOrder, mockRates);
    assert.equal(converted, 185000);
  });

  test("converts USD orders to INR using locked fxRate (1 INR = 0.012 USD)", () => {
    const usdOrder = {
      totalAmount: 3000, // $3,000 USD
      currency: "USD",
      fxRate: 0.012,
    };
    const converted = convertOrderAmountToINR(usdOrder, mockRates);
    // 3000 / 0.012 = 250,000 INR
    assert.equal(converted, 250000);
  });

  test("converts EUR orders to INR using locked fxRate (1 INR = 0.011 EUR)", () => {
    const eurOrder = {
      totalAmount: 2200, // 2,200 EUR
      currency: "EUR",
      fxRate: 0.011,
    };
    const converted = convertOrderAmountToINR(eurOrder, mockRates);
    // 2200 / 0.011 = 200,000 INR
    assert.equal(converted, 200000);
  });

  test("converts AED orders to INR using locked fxRate (1 INR = 0.044 AED)", () => {
    const aedOrder = {
      totalAmount: 4400, // 4,400 AED
      currency: "AED",
      fxRate: 0.044,
    };
    const converted = convertOrderAmountToINR(aedOrder, mockRates);
    // 4400 / 0.044 = 100,000 INR
    assert.equal(converted, 100000);
  });

  test("safely handles inverted fxRate (e.g. 1 USD = 85.0 INR)", () => {
    const usdInverted = {
      totalAmount: 1000, // $1,000 USD
      currency: "USD",
      fxRate: 85.0, // Inverted: 85 INR per USD
    };
    const converted = convertOrderAmountToINR(usdInverted, mockRates);
    // 1000 * 85.0 = 85,000 INR
    assert.equal(converted, 85000);
  });

  test("falls back to central exchange rates when order fxRate is missing", () => {
    const orderNoFx = {
      totalAmount: 1200, // $1,200 USD
      currency: "USD",
      fxRate: null,
    };
    const converted = convertOrderAmountToINR(orderNoFx, mockRates);
    // 1200 / 0.012 = 100,000 INR
    assert.equal(converted, 100000);
  });

  test("converts JPY orders accurately", () => {
    const jpyOrder = {
      totalAmount: 370000, // 370,000 JPY
      currency: "JPY",
      fxRate: 1.85,
    };
    const converted = convertOrderAmountToINR(jpyOrder, mockRates);
    // 370000 / 1.85 = 200,000 INR
    assert.equal(converted, 200000);
  });

  test("safely handles 0, null, or invalid amounts without throwing", () => {
    assert.equal(convertOrderAmountToINR({ totalAmount: 0, currency: "USD" }), 0);
    assert.equal(convertOrderAmountToINR({ totalAmount: null, currency: "EUR" }), 0);
    assert.equal(convertOrderAmountToINR({ totalAmount: "invalid" as any, currency: "INR" }), 0);
  });
});
