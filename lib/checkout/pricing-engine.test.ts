import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Prisma } from "@prisma/client";
import {
    calculatePricingPure,
    recordCouponRedemption,
    type PricingEngineInput,
    type CouponModelLike,
    type OfferModelLike,
    type ShippingRateModelLike,
} from "./pricing-engine";

const NOW = new Date("2026-10-26T12:00:00Z");

const sampleLineItem = {
    id: "line_1",
    productId: "prod_kashan",
    title: "Antique Royal Kashan Rug",
    collectionId: "col_heritage",
    categoryId: "cat_persian",
    quantity: 1,
    unitPrice: 100000, // ₹100,000 base
};

describe("Pricing Engine — Pure Calculations", () => {
    // ------------------------------------------------------------------------
    // 1. BASE CALCULATION & ZERO-TOTAL
    // ------------------------------------------------------------------------
    it("calculates standard line subtotal without discounts", () => {
        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.subtotal.toString(), "100000");
        assert.equal(res.discountTotal.toString(), "0");
        assert.equal(res.shipping.isFree, true); // Domestic free over ₹50,000
        assert.equal(res.total.toString(), "100000");
        assert.equal(res.minorUnits.total, 10000000); // 100,000 * 100 paise
    });

    it("handles zero lines by returning clean zero result", () => {
        const input: PricingEngineInput = {
            lines: [],
            destinationCountry: "IN",
            currency: "INR",
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.subtotal.toString(), "0");
        assert.equal(res.total.toString(), "0");
        assert.equal(res.minorUnits.total, 0);
    });

    // ------------------------------------------------------------------------
    // 2. PERCENT COUPONS & CAPS
    // ------------------------------------------------------------------------
    it("applies percent coupon correctly", () => {
        const coupon: CouponModelLike = {
            id: "coup_festive",
            code: "FESTIVE20",
            type: "PERCENT",
            value: 20, // 20%
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "FESTIVE20",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, true);
        assert.equal(res.discountTotal.toString(), "20000"); // 20% of 100,000
        assert.equal(res.total.toString(), "80000");
    });

    it("enforces maxDiscount cap on percentage coupon", () => {
        const coupon: CouponModelLike = {
            id: "coup_big",
            code: "MEGA50",
            type: "PERCENT",
            value: 50, // 50% of 100,000 would be 50,000
            maxDiscount: 15000, // Capped at ₹15,000
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "MEGA50",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, true);
        assert.equal(res.discountTotal.toString(), "15000"); // Cap respected
        assert.equal(res.total.toString(), "85000");
    });

    // ------------------------------------------------------------------------
    // 3. FIXED AMOUNT COUPON & OVER-DISCOUNT (ZERO-TOTAL FLOOR)
    // ------------------------------------------------------------------------
    it("applies fixed amount coupon and caps at cart subtotal (never negative total)", () => {
        const coupon: CouponModelLike = {
            id: "coup_voucher",
            code: "VOUCHER150K",
            type: "FIXED",
            value: 150000, // ₹150,000 voucher on ₹100,000 rug
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "VOUCHER150K",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, true);
        assert.equal(res.discountTotal.toString(), "100000"); // Capped at subtotal
        assert.equal(res.total.toString(), "0"); // Total cannot be negative
        assert.equal(res.minorUnits.total, 0);
    });

    // ------------------------------------------------------------------------
    // 4. FREE SHIPPING COUPON
    // ------------------------------------------------------------------------
    it("waives shipping fee with FREE_SHIPPING coupon", () => {
        const shippingRates: ShippingRateModelLike[] = [{
            id: "rate_intl",
            zoneId: "zone_us",
            name: "US Express Courier",
            type: "FLAT",
            price: 5000, // ₹5,000
            currency: "INR",
            sortOrder: 0,
        }];

        const coupon: CouponModelLike = {
            id: "coup_freeship",
            code: "FREESHIP",
            type: "FREE_SHIPPING",
            value: 0,
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        // Under Worldwide Free Delivery Policy (O1), shipping is complimentary
        const inputWithout: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "US",
            currency: "INR",
            shippingRateId: "rate_intl",
        };
        const resWithout = calculatePricingPure(inputWithout, { shippingRates, now: NOW });
        assert.equal(resWithout.shipping.isFree, true);
        assert.equal(resWithout.shipping.price.toString(), "0");

        // With FREE_SHIPPING coupon: coupon is marked valid and grants free shipping
        const inputWith: PricingEngineInput = {
            ...inputWithout,
            couponCode: "FREESHIP",
        };
        const resWith = calculatePricingPure(inputWith, { coupon, shippingRates, now: NOW });
        assert.equal(resWith.coupon?.isValid, true);
        assert.equal(resWith.shipping.isFree, true);
        assert.equal(resWith.shipping.freeReason, "COUPON");
        assert.equal(resWith.shipping.price.toString(), "0");
        assert.equal(resWith.total.toString(), "100000");
    });

    // ------------------------------------------------------------------------
    // 5. AUTOMATIC OFFERS & STACKING
    // ------------------------------------------------------------------------
    it("applies automatic offer and prioritizes highest non-stackable offer", () => {
        const autoOffers: OfferModelLike[] = [
            {
                id: "offer_low",
                title: "10% Spring Offer",
                slug: "spring-10",
                discountType: "PERCENTAGE",
                discountValue: 10,
                validFrom: new Date("2026-01-01"),
                validUntil: new Date("2026-12-31"),
                isActive: true,
                autoApply: true,
                stackable: false,
                priority: 1,
            },
            {
                id: "offer_high",
                title: "15% Diwali VIP Offer",
                slug: "diwali-15",
                discountType: "PERCENTAGE",
                discountValue: 15,
                validFrom: new Date("2026-01-01"),
                validUntil: new Date("2026-12-31"),
                isActive: true,
                autoApply: true,
                stackable: false,
                priority: 10, // Higher priority
            },
        ];

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
        };

        const res = calculatePricingPure(input, { autoOffers, now: NOW });
        assert.equal(res.autoOffers.length, 1);
        assert.equal(res.autoOffers[0].id, "offer_high");
        assert.equal(res.discountTotal.toString(), "15000"); // 15% of 100,000
    });

    it("splits an auto-offer only across eligible lines (lineOfferDiscount)", () => {
        const autoOffers: OfferModelLike[] = [{
            id: "o1", title: "20% on A", slug: "a-20", discountType: "PERCENTAGE", discountValue: 20,
            validFrom: new Date("2026-01-01"), validUntil: new Date("2026-12-31"),
            isActive: true, autoApply: true, stackable: false, priority: 1,
            productIds: ["prod_a"],
        }];
        const res = calculatePricingPure({
            lines: [
                { ...sampleLineItem, id: "la", productId: "prod_a", unitPrice: 1000, quantity: 1 },
                { ...sampleLineItem, id: "lb", productId: "prod_b", unitPrice: 1000, quantity: 1 },
            ],
            destinationCountry: "IN", currency: "INR",
        }, { autoOffers, now: NOW });
        assert.equal(res.lines[0].lineOfferDiscount.toString(), "200");
        assert.equal(res.lines[1].lineOfferDiscount.toString(), "0");
    });

    it("rejects non-stackable coupon if non-stackable auto-offer is applied", () => {
        const autoOffers: OfferModelLike[] = [{
            id: "offer_exclusive",
            title: "Exclusive 10%",
            slug: "excl-10",
            discountType: "PERCENTAGE",
            discountValue: 10,
            validFrom: new Date("2026-01-01"),
            validUntil: new Date("2026-12-31"),
            isActive: true,
            autoApply: true,
            stackable: false, // Non-stackable
            priority: 5,
        }];

        const coupon: CouponModelLike = {
            id: "coup_extra",
            code: "EXTRA5",
            type: "PERCENT",
            value: 5,
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: false, // Non-stackable
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "EXTRA5",
        };

        const res = calculatePricingPure(input, { autoOffers, coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /cannot be combined/i);
    });

    it("supersedes non-stackable auto-offer when user coupon yields greater savings (best discount rule)", () => {
        const autoOffers: OfferModelLike[] = [
            {
                id: "offer-diwali",
                title: "Diwali 20%",
                slug: "diwali-20",
                discountType: "PERCENTAGE",
                discountValue: 20,
                autoApply: true,
                stackable: false,
                priority: 1,
                isActive: true,
                validFrom: new Date("2026-01-01"),
                validUntil: new Date("2026-12-31"),
            },
        ];

        const coupon: CouponModelLike = {
            id: "coup-zishan",
            code: "ZISHAN50",
            type: "PERCENT",
            value: 25, // 25% > 20%
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: false,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem], // ₹100,000
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "ZISHAN50",
        };

        const res = calculatePricingPure(input, { autoOffers, coupon, now: NOW });
        assert.equal(res.coupon?.isValid, true);
        assert.equal(res.coupon?.code, "ZISHAN50");
        assert.equal(res.autoOffers.length, 0); // inferior auto-offer was superseded
        assert.equal(res.discountTotal.toNumber(), 25000); // 25% of 100,000
    });

    it("allows stackable referral coupon to combine with active auto-offer", () => {
        const autoOffers: OfferModelLike[] = [
            {
                id: "offer-diwali",
                title: "Diwali 20%",
                slug: "diwali-20",
                discountType: "PERCENTAGE",
                discountValue: 20,
                autoApply: true,
                stackable: false,
                priority: 1,
                isActive: true,
                validFrom: new Date("2026-01-01"),
                validUntil: new Date("2026-12-31"),
            },
        ];

        const coupon: CouponModelLike = {
            id: "coup-ref",
            code: "AAMNA10",
            type: "PERCENT",
            value: 10,
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true, // Referral code with stacking enabled
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem], // ₹100,000
            destinationCountry: "IN",
            currency: "INR",
            couponCode: "AAMNA10",
        };

        const res = calculatePricingPure(input, { autoOffers, coupon, now: NOW });
        assert.equal(res.coupon?.isValid, true);
        assert.equal(res.autoOffers.length, 1);
        assert.equal(res.autoOffers[0].amount.toNumber(), 20000); // 20% = 20,000
        // Referral coupon applies 10% on eligible 100,000 base = 10,000
        assert.equal(res.coupon?.discountAmount.toNumber(), 10000);
        assert.equal(res.discountTotal.toNumber(), 30000);
    });

    // ------------------------------------------------------------------------
    // 6. CURRENCY CONVERSION & JPY ZERO-DECIMAL
    // ------------------------------------------------------------------------
    it("converts amounts to USD with standard 2 decimal places and cents", () => {
        const input: PricingEngineInput = {
            lines: [sampleLineItem], // ₹100,000
            destinationCountry: "US",
            currency: "USD",
            fxRateOverride: 0.012, // 1 INR = 0.012 USD -> $1,200.00
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.currency, "USD");
        assert.equal(res.subtotal.toString(), "1200");
        assert.equal(res.minorUnits.subtotal, 120000); // $1,200.00 = 120,000 cents
        assert.equal(res.breakdown.subtotalFormatted.includes("$1,200"), true);
    });

    it("handles JPY zero-decimal currency without fractional yen or cents", () => {
        const input: PricingEngineInput = {
            lines: [sampleLineItem], // ₹100,000
            destinationCountry: "JP",
            currency: "JPY",
            fxRateOverride: 1.854321, // 1 INR = 1.854321 JPY -> 185432 JPY
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.currency, "JPY");
        assert.equal(res.subtotal.toString(), "185432"); // Rounded to 0 decimal places
        assert.equal(res.minorUnits.subtotal, 185432); // In JPY minor unit = 1 JPY (not multiplied by 100)
    });

    // ------------------------------------------------------------------------
    // 7. COUPON RESTRICTIONS (EXPIRED, USAGE LIMITS, FIRST ORDER, MIN SPEND)
    // ------------------------------------------------------------------------
    it("rejects expired coupon", () => {
        const coupon: CouponModelLike = {
            id: "coup_expired",
            code: "OLD20",
            type: "PERCENT",
            value: 20,
            startsAt: new Date("2025-01-01"),
            endsAt: new Date("2025-12-31"), // Expired before 2026
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            couponCode: "OLD20",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /expired/i);
    });

    it("rejects coupon when global usageLimit is exhausted", () => {
        const coupon: CouponModelLike = {
            id: "coup_used_up",
            code: "LIMITED50",
            type: "PERCENT",
            value: 10,
            startsAt: new Date("2026-01-01"),
            usageLimit: 50,
            redemptionsCount: 50, // All 50 used
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            couponCode: "LIMITED50",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /maximum total usage limit/i);
    });

    it("rejects coupon when customer usage limit is reached", () => {
        const coupon: CouponModelLike = {
            id: "coup_cust_limit",
            code: "ONCEONLY",
            type: "PERCENT",
            value: 10,
            startsAt: new Date("2026-01-01"),
            perCustomerLimit: 1,
            customerRedemptionsCount: 1, // User already redeemed once
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            couponCode: "ONCEONLY",
            customer: { id: "user_456" },
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /already used this coupon the maximum/i);
    });

    it("rejects first-order coupon if customer has previous orders", () => {
        const coupon: CouponModelLike = {
            id: "coup_welcome",
            code: "WELCOME10",
            type: "PERCENT",
            value: 10,
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: true,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            couponCode: "WELCOME10",
            customer: { id: "user_existing" },
        };

        const res = calculatePricingPure(input, {
            coupon,
            previousOrderCount: 2, // Has 2 previous completed orders
            now: NOW,
        });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /first-time buyers only/i);
    });

    it("rejects coupon if cart subtotal is below minSubtotal", () => {
        const coupon: CouponModelLike = {
            id: "coup_high_tier",
            code: "LUXURY50",
            type: "PERCENT",
            value: 15,
            minSubtotal: 200000, // ₹200,000 required
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: false,
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [sampleLineItem], // Only ₹100,000 in cart
            couponCode: "LUXURY50",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /Minimum order amount of/i);
    });

    it("skips sale items when excludeSaleItems is true", () => {
        const coupon: CouponModelLike = {
            id: "coup_fullprice",
            code: "REGULAR20",
            type: "PERCENT",
            value: 20,
            startsAt: new Date("2026-01-01"),
            firstOrderOnly: false,
            appliesTo: "ALL",
            excludeSaleItems: true, // Do not discount sale items
            stackable: true,
            isActive: true,
        };

        const input: PricingEngineInput = {
            lines: [
                {
                    ...sampleLineItem,
                    id: "sale_item",
                    isSaleItem: true, // Marked as clearance
                },
            ],
            couponCode: "REGULAR20",
        };

        const res = calculatePricingPure(input, { coupon, now: NOW });
        assert.equal(res.coupon?.isValid, false);
        assert.match(res.coupon?.rejectionReason || "", /None of the items in your cart are eligible/i);
    });

    // ------------------------------------------------------------------------
    // 8. TAX CALCULATIONS (DOMESTIC INCLUSIVE VS EXPORT ZERO-RATED)
    // ------------------------------------------------------------------------
    it("applies zero-rated export tax on international shipping destination", () => {
        const input: PricingEngineInput = {
            lines: [sampleLineItem],
            destinationCountry: "US", // International
            currency: "USD",
            fxRateOverride: 0.012,
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.tax.rate, 0);
        assert.equal(res.tax.amount.toString(), "0");
        assert.match(res.tax.name, /Export/i);
    });

    it("calculates 18% inclusive GST for domestic Indian shipments", () => {
        const input: PricingEngineInput = {
            lines: [sampleLineItem], // ₹100,000
            destinationCountry: "IN",
            currency: "INR",
        };

        const res = calculatePricingPure(input, { now: NOW });
        assert.equal(res.tax.rate, 0.18);
        assert.equal(res.tax.inclusive, true);
        // Tax = 100,000 * (0.18 / 1.18) = 15,254.24
        assert.equal(res.tax.amount.toString(), "15254.24");
        // Because inclusive, final total is still ₹100,000
        assert.equal(res.total.toString(), "100000");
    });
});

describe("Pricing Engine — Transactional Coupon Redemption Race Defense", () => {
    it("aborts redemption if coupon reached usage limit in concurrent transaction", async () => {
        // Mock Prisma Transaction Client
        const mockTx = {
            coupon: {
                findUnique: async () => ({
                    id: "coup_hot",
                    code: "HOT50",
                    usageLimit: 10,
                    perCustomerLimit: 1,
                    isActive: true,
                    _count: { redemptions: 10 }, // Just hit 10 concurrently
                }),
            },
            couponRedemption: {
                count: async () => 0,
                create: async () => ({ id: "red_1" }),
            },
        } as unknown as Prisma.TransactionClient;

        await assert.rejects(
            async () => {
                await recordCouponRedemption(mockTx, {
                    couponId: "coup_hot",
                    orderId: "order_123",
                    userId: "user_buyer",
                    amount: 5000,
                });
            },
            {
                message: /This coupon was just used up by another order/,
            }
        );
    });

    it("aborts redemption if customer exceeded perCustomerLimit in transaction", async () => {
        const mockTx = {
            coupon: {
                findUnique: async () => ({
                    id: "coup_one_time",
                    code: "VIP1",
                    usageLimit: 100,
                    perCustomerLimit: 1,
                    isActive: true,
                    _count: { redemptions: 20 },
                }),
            },
            couponRedemption: {
                count: async () => 1, // Already has 1 redemption
                create: async () => ({ id: "red_1" }),
            },
        } as unknown as Prisma.TransactionClient;

        await assert.rejects(
            async () => {
                await recordCouponRedemption(mockTx, {
                    couponId: "coup_one_time",
                    orderId: "order_123",
                    userId: "user_greedy",
                    amount: 5000,
                });
            },
            {
                message: /already reached the maximum usage limit/,
            }
        );
    });
});
