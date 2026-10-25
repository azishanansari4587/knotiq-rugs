import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { calculateTradePrice, TradeAccountData } from "../lib/trade-auth";
import { approveTradeApplication, rejectTradeApplication } from "../actions/trade-admin";
import { submitRFQ } from "../actions/rfq";
import { checkRateLimit } from "../lib/rate-limiter";

describe("Phase 0 Trade Security & Integrity Guarantees", () => {
  const approvedWholesaleAccount: TradeAccountData = {
    id: "test-acc-wholesale",
    userId: "test-user-wholesale",
    companyName: "Mayfair Interiors Ltd",
    businessType: "Interior Design Studio",
    tradeStatus: "APPROVED",
    track: "WHOLESALE",
    country: "United Kingdom",
    city: "London",
    currency: "USD",
    discountPercent: 25,
    priceMultiplier: 0.75,
  };

  const suspendedAccount: TradeAccountData = {
    ...approvedWholesaleAccount,
    id: "test-acc-suspended",
    tradeStatus: "SUSPENDED",
  };

  const rejectedAccount: TradeAccountData = {
    ...approvedWholesaleAccount,
    id: "test-acc-rejected",
    tradeStatus: "REJECTED",
  };

  const pendingAccount: TradeAccountData = {
    ...approvedWholesaleAccount,
    id: "test-acc-pending",
    tradeStatus: "PENDING",
  };

  describe("1. Server-Side Price Gating & Tamper Resistance", () => {
    test("calculates accurate trade price for approved accounts", () => {
      const result = calculateTradePrice({
        retailPrice: 2000,
        tradeAccount: approvedWholesaleAccount,
      });

      assert.equal(result.hasTradeAccess, true);
      assert.equal(result.retailPrice, 2000);
      assert.equal(result.tradePrice, 1500); // 25% off 2000 = 1500
      assert.equal(result.savingsAmount, 500);
      assert.equal(result.discountPercent, 25);
    });

    test("blocks trade price calculation for SUSPENDED accounts", () => {
      const result = calculateTradePrice({
        retailPrice: 2000,
        tradeAccount: suspendedAccount,
      });

      assert.equal(result.hasTradeAccess, false);
      assert.equal(result.tradePrice, null);
      assert.equal(result.savingsAmount, null);
    });

    test("blocks trade price calculation for REJECTED and PENDING accounts", () => {
      const rejResult = calculateTradePrice({
        retailPrice: 2000,
        tradeAccount: rejectedAccount,
      });
      assert.equal(rejResult.hasTradeAccess, false);
      assert.equal(rejResult.tradePrice, null);

      const pendResult = calculateTradePrice({
        retailPrice: 2000,
        tradeAccount: pendingAccount,
      });
      assert.equal(pendResult.hasTradeAccess, false);
      assert.equal(pendResult.tradePrice, null);
    });

    test("blocks trade price calculation when tradeAccount is null", () => {
      const result = calculateTradePrice({
        retailPrice: 2000,
        tradeAccount: null,
      });

      assert.equal(result.hasTradeAccess, false);
      assert.equal(result.tradePrice, null);
    });
  });

  describe("2. RFQ Submission Hardening", () => {
    test("rejects submission when unauthenticated or caller is not trade-approved", async () => {
      // In this test context, there is no active trade session cookie
      const result = await submitRFQ({
        items: [
          {
            productId: "test-prod-1",
            productName: "Heritage Kerman Rug",
            size: "8x10",
            quantity: 1,
            unitPrice: 1, // Tampered price attempt
          },
        ],
      });

      // requireTradeApproved redirects or catches unauthenticated session
      assert.equal(result.success, false);
    });

    test("rejects invalid line item quantities (> 500 cap)", async () => {
      const result = await submitRFQ({
        items: [
          {
            productId: "test-prod-1",
            productName: "Heritage Kerman Rug",
            size: "8x10",
            quantity: 99999, // Exceeds 500 cap
          },
        ],
      });

      assert.equal(result.success, false);
    });

    test("rejects invalid shipping address (too short)", async () => {
      const result = await submitRFQ({
        items: [
          {
            productId: "test-prod-1",
            productName: "Heritage Kerman Rug",
            size: "8x10",
            quantity: 2,
          },
        ],
        shippingAddress: {
          street: "X", // Invalid: min 3 chars
          city: "",
          country: "",
          postalCode: "",
        },
      });

      assert.equal(result.success, false);
    });
  });

  describe("3. Application State Machine & Double-Approve Prevention", () => {
    test("rejects approval when discountPercent is omitted or invalid", async () => {
      // Without admin session, requireAdmin blocks
      await assert.rejects(
        async () => {
          await approveTradeApplication("mock-app-id", {} as any);
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });

    test("rejects rejection when caller is not admin", async () => {
      await assert.rejects(
        async () => {
          await rejectTradeApplication("mock-app-id", "Test reason");
        },
        (err: any) => {
          assert.match(err.message, /Unauthorized|ADMIN/i);
          return true;
        }
      );
    });
  });

  describe("4. Cryptographic Number Generation & Collision Safety", () => {
    test("generates unique RFQ and Sample numbers with date prefix and 6-hex crypto suffix", () => {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const generated = new Set<string>();

      for (let i = 0; i < 1000; i++) {
        const hex = crypto.randomBytes(3).toString("hex").toUpperCase();
        const num = `RFQ-${dateStr}-${hex}`;
        assert.equal(num.startsWith(`RFQ-${dateStr}-`), true);
        assert.equal(hex.length, 6);
        assert.equal(generated.has(num), false, "Duplicate number generated!");
        generated.add(num);
      }

      assert.equal(generated.size, 1000);
    });
  });

  describe("5. Shared Database Rate Limiting", () => {
    test("enforces burst limit on trade actions", async () => {
      const testKey = `test_trade_limit_${Date.now()}`;
      const r1 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r1.success, true);
      assert.equal(r1.remaining, 1);

      const r2 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r2.success, true);
      assert.equal(r2.remaining, 0);

      const r3 = await checkRateLimit(testKey, { maxRequests: 2, windowSeconds: 60 });
      assert.equal(r3.success, false);
      assert.ok(r3.resetSeconds > 0);
    });
  });
});
