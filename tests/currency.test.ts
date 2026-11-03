import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
    SUPPORTED_CURRENCIES,
    FALLBACK_RATES_FROM_INR,
    isSupportedCurrency,
    isProviderAllowedForCurrency,
} from "../lib/currency/config";
import { getFxRates } from "../lib/currency/fx";

const realFetch = globalThis.fetch;
afterEach(() => {
    globalThis.fetch = realFetch;
});

describe("currency config", () => {
    it("supports exactly the 7 top-bar currencies in order", () => {
        assert.deepEqual([...SUPPORTED_CURRENCIES], ["INR", "AED", "GBP", "USD", "CAD", "AUD", "EUR"]);
        for (const c of SUPPORTED_CURRENCIES) assert.ok(FALLBACK_RATES_FROM_INR[c] > 0);
    });

    it("validates currency codes case-insensitively", () => {
        assert.ok(isSupportedCurrency("usd"));
        assert.ok(!isSupportedCurrency("JPY"));
        assert.ok(!isSupportedCurrency(null));
    });

    it("Razorpay is INR-only; other providers are unrestricted", () => {
        assert.ok(isProviderAllowedForCurrency("razorpay", "INR"));
        assert.ok(!isProviderAllowedForCurrency("razorpay", "USD"));
        assert.ok(isProviderAllowedForCurrency("stripe", "USD"));
        assert.ok(isProviderAllowedForCurrency("wire", "GBP"));
    });
});

describe("getFxRates", () => {
    it("falls back to static rates when the provider is unreachable", async () => {
        globalThis.fetch = (async () => {
            throw new Error("network down");
        }) as typeof fetch;
        const rates = await getFxRates();
        assert.deepEqual(rates, { ...FALLBACK_RATES_FROM_INR });
    });

    it("uses live rates, ignores invalid ones, and pins INR to 1", async () => {
        globalThis.fetch = (async () =>
            new Response(JSON.stringify({ rates: { USD: 0.0115, EUR: -1, GBP: "x", INR: 5 } }), { status: 200 })) as typeof fetch;
        const rates = await getFxRates();
        assert.equal(rates.USD, 0.0115);
        assert.equal(rates.EUR, FALLBACK_RATES_FROM_INR.EUR);
        assert.equal(rates.GBP, FALLBACK_RATES_FROM_INR.GBP);
        assert.equal(rates.INR, 1);
    });
});
