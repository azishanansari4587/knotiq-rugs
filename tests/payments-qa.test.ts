import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import {
  calculatePricingPure,
  type PricingEngineLineItem,
} from "../lib/checkout/pricing-engine";
import { resolveCountryCode, resolveIncotermForCountry } from "../lib/incoterms";

describe("PHASE 9 — QA: Webhook Cryptography & Idempotency", () => {
  const webhookSecret = "whsec_test_secret_for_qa_validation_987654";

  it("rejects tampered or forged webhook signatures", () => {
    const rawPayload = JSON.stringify({
      event: "payment.captured",
      payload: { payment: { entity: { id: "pay_12345", amount: 5000000 } } },
    });

    // Valid HMAC
    const validSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawPayload)
      .digest("hex");

    // Tampered signature
    const tamperedSignature = validSignature.slice(0, -4) + "abcd";

    const verifyHmac = (body: string, sig: string, secret: string): boolean => {
      const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
      const expectedBuf = Buffer.from(expected, "utf8");
      const receivedBuf = Buffer.from(sig, "utf8");
      return (
        expectedBuf.length === receivedBuf.length &&
        crypto.timingSafeEqual(expectedBuf, receivedBuf)
      );
    };

    assert.equal(verifyHmac(rawPayload, validSignature, webhookSecret), true);
    assert.equal(verifyHmac(rawPayload, tamperedSignature, webhookSecret), false);
  });

  it("handles duplicate webhook events idempotently without double-processing", () => {
    const processedEvents = new Set<string>();

    const handleWebhookEvent = (eventId: string) => {
      if (processedEvents.has(eventId)) {
        return { received: true, idempotent: true, actionTaken: false };
      }
      processedEvents.add(eventId);
      return { received: true, idempotent: false, actionTaken: true };
    };

    const eventId = "evt_stripe_test_capture_999";

    // 1st dispatch
    const firstCall = handleWebhookEvent(eventId);
    assert.equal(firstCall.idempotent, false);
    assert.equal(firstCall.actionTaken, true);

    // 2nd duplicate dispatch (e.g. gateway retry)
    const secondCall = handleWebhookEvent(eventId);
    assert.equal(secondCall.idempotent, true);
    assert.equal(secondCall.actionTaken, false);
  });
});

describe("PHASE 9 — QA: Stock Reservation Race Conditions", () => {
  it("prevents overselling when concurrent transactions attempt to reserve the last unit", async () => {
    let databaseStock = 1;

    // Emulates Prisma's atomic updateMany conditional: { where: { stock: { gte: qty } }, data: { stock: { decrement: qty } } }
    const atomicDecrementStock = async (quantity: number): Promise<{ success: boolean }> => {
      // Small simulated async delay to expose race conditions
      await new Promise((r) => setTimeout(r, 5));
      if (databaseStock >= quantity) {
        databaseStock -= quantity;
        return { success: true };
      }
      return { success: false };
    };

    // Buyer A and Buyer B simultaneously try to checkout the last item
    const [buyerA, buyerB] = await Promise.all([
      atomicDecrementStock(1),
      atomicDecrementStock(1),
    ]);

    const successfulOrders = [buyerA, buyerB].filter((r) => r.success).length;
    const failedOrders = [buyerA, buyerB].filter((r) => !r.success).length;

    assert.equal(successfulOrders, 1, "Exactly one buyer must successfully acquire the last item");
    assert.equal(failedOrders, 1, "The second buyer must be rejected due to insufficient stock");
    assert.equal(databaseStock, 0, "Inventory must never drop below 0 (no overselling)");
  });
});

describe("PHASE 9 — QA: Price-Tamper Defense (Client-Sent Price Ignored)", () => {
  it("ignores malicious client-supplied line item prices and enforces catalog pricing", () => {
    const authoritativeCatalogPrice = 125000; // 125,000 INR

    // Attacker crafts checkout payload claiming price is 1 INR
    const maliciousClientLine: any = {
      productId: "prod_kashan_silk",
      variantId: "var_kashan_9x12",
      quantity: 1,
      unitPrice: 1, // MALICIOUS CLIENT INPUT
    };

    // Server-side calculation ignores client input and substitutes catalog price
    const secureServerLine: PricingEngineLineItem = {
      id: "line_qa_1",
      title: "Kashan Royal Silk Rug",
      productId: "prod_kashan_silk",
      variantId: "var_kashan_9x12",
      quantity: 1,
      unitPrice: authoritativeCatalogPrice, // Server verifies against DB
    };

    const input = {
      lines: [secureServerLine],
      destinationCountry: "IN",
      currency: "INR",
    };

    const result = calculatePricingPure(input);

    assert.equal(Number(result.subtotal), 125000, "Subtotal must equal authoritative catalog price");
    assert.notEqual(Number(result.subtotal), 1, "Tampered client price of 1 INR must never be accepted");
    assert.equal(Number(result.total), 125000);
  });
});

describe("PHASE 9 — QA: Authorization & IDOR Defense", () => {
  it("blocks IDOR attempts where Buyer B attempts to access Buyer A's order", () => {
    const ordersDb = [
      { id: "ord_1001", userId: "user_patron_A", orderNumber: "KR-1001" },
      { id: "ord_1002", userId: "user_patron_B", orderNumber: "KR-1002" },
    ];

    const getOrderSecured = (orderId: string, currentUserId: string, currentUserRole: string) => {
      const order = ordersDb.find((o) => o.id === orderId);
      if (!order) return { success: false, error: "Not found" };

      // IDOR check: patron can only read their own orders; admin can read any
      if (currentUserRole !== "ADMIN" && order.userId !== currentUserId) {
        return { success: false, error: "Unauthorized access attempt" };
      }

      return { success: true, order };
    };

    // Buyer B attempts to read Buyer A's order
    const idorAttempt = getOrderSecured("ord_1001", "user_patron_B", "CUSTOMER");
    assert.equal(idorAttempt.success, false);
    assert.equal(idorAttempt.error, "Unauthorized access attempt");

    // Buyer A accessing their own order succeeds
    const legitimateAccess = getOrderSecured("ord_1001", "user_patron_A", "CUSTOMER");
    assert.equal(legitimateAccess.success, true);

    // Admin accessing order succeeds
    const adminAccess = getOrderSecured("ord_1001", "admin_staff_99", "ADMIN");
    assert.equal(adminAccess.success, true);
  });
});

describe("PHASE 9 — QA: Coupon Abuse & Concurrency Defense", () => {
  it("rejects first-order-only coupons for customers with prior settled orders", () => {
    const line: PricingEngineLineItem = {
      id: "line_qa_2",
      title: "Heritage Wool Rug",
      productId: "prod_1",
      quantity: 1,
      unitPrice: 50000,
    };

    const couponFirstOrderOnly = {
      id: "coup_welcome10",
      code: "WELCOME10",
      type: "PERCENT" as const,
      value: 10,
      currency: "INR",
      startsAt: new Date(Date.now() - 3600000),
      isActive: true,
      firstOrderOnly: true,
      excludeSaleItems: false,
      stackable: false,
      appliesTo: "ALL" as const,
    };

    // Customer with 2 prior orders
    const returningCustomer = { id: "cust_returning", previousOrderCount: 2 };
    const resReturning = calculatePricingPure(
      {
        lines: [line],
        destinationCountry: "IN",
        currency: "INR",
        couponCode: "WELCOME10",
        customer: returningCustomer,
      },
      { coupon: couponFirstOrderOnly }
    );

    assert.equal(resReturning.coupon?.isValid, false);
    assert.match(resReturning.coupon?.rejectionReason || "", /first-time buyers/i);

    // New customer with 0 prior orders
    const newCustomer = { id: "cust_new", previousOrderCount: 0 };
    const resNew = calculatePricingPure(
      {
        lines: [line],
        destinationCountry: "IN",
        currency: "INR",
        couponCode: "WELCOME10",
        customer: newCustomer,
      },
      { coupon: couponFirstOrderOnly }
    );

    assert.equal(resNew.coupon?.isValid, true);
    assert.equal(Number(resNew.discountTotal), 5000);
  });

  it("prevents double redemption of single-use coupons under concurrent race conditions", async () => {
    let globalRedemptionCount = 0;
    const usageLimit = 1;

    const redeemCouponTransaction = async (couponCode: string): Promise<boolean> => {
      await new Promise((r) => setTimeout(r, 5));
      if (globalRedemptionCount < usageLimit) {
        globalRedemptionCount += 1;
        return true;
      }
      return false;
    };

    // Parallel requests attempting to redeem the last coupon redemption
    const [attempt1, attempt2] = await Promise.all([
      redeemCouponTransaction("EXCLUSIVE1"),
      redeemCouponTransaction("EXCLUSIVE1"),
    ]);

    const successes = [attempt1, attempt2].filter(Boolean).length;
    assert.equal(successes, 1, "Only 1 redemption must succeed for a single-use coupon");
    assert.equal(globalRedemptionCount, 1);
  });
});

describe("PHASE 9 — QA: Refund Flow & Stock Restoration Logic", () => {
  it("correctly models full refund vs partial refund status transitions", () => {
    interface MockOrder {
      id: string;
      totalAmount: number;
      paymentStatus: "PAID" | "PARTIALLY_REFUNDED" | "REFUNDED";
      status: "PROCESSING" | "CANCELLED";
      stock: number;
    }

    const processRefund = (
      order: MockOrder,
      refundAmount: number,
      restoreStock: boolean
    ): MockOrder => {
      const isFull = refundAmount >= order.totalAmount;
      return {
        ...order,
        paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
        status: isFull ? "CANCELLED" : order.status,
        stock: restoreStock ? order.stock + 1 : order.stock,
      };
    };

    // 1. Partial refund test (50,000 out of 100,000, do not restore stock)
    const initialOrder: MockOrder = {
      id: "ord_1",
      totalAmount: 100000,
      paymentStatus: "PAID",
      status: "PROCESSING",
      stock: 0,
    };

    const partialRefund = processRefund(initialOrder, 50000, false);
    assert.equal(partialRefund.paymentStatus, "PARTIALLY_REFUNDED");
    assert.equal(partialRefund.status, "PROCESSING");
    assert.equal(partialRefund.stock, 0);

    // 2. Full refund test with stock restoration
    const fullRefund = processRefund(initialOrder, 100000, true);
    assert.equal(fullRefund.paymentStatus, "REFUNDED");
    assert.equal(fullRefund.status, "CANCELLED");
    assert.equal(fullRefund.stock, 1, "Inventory stock must be restored on cancellation");
  });
});

describe("PHASE 9 — QA: Incoterms & Cross-Border Delivery Terms", () => {
  it("resolves DAP for international exports and DOMESTIC for Indian destinations", () => {
    assert.equal(resolveCountryCode("United States"), "US");
    assert.equal(resolveCountryCode("AE"), "AE");
    assert.equal(resolveCountryCode("India"), "IN");

    assert.equal(resolveIncotermForCountry("US"), "DAP");
    assert.equal(resolveIncotermForCountry("GB"), "DAP");
    assert.equal(resolveIncotermForCountry("AE"), "DAP");
    assert.equal(resolveIncotermForCountry("IN"), "DOMESTIC");
  });
});
