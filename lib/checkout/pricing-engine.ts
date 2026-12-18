/**
 * Knotiq Rugs — Single Source of Truth Pricing Engine
 * 
 * Used across:
 * - Cart page & mini-cart drawer
 * - Checkout page (client and server validation)
 * - createCheckoutOrder server action (authoritative order totals before charge)
 * - Admin order preview & manual quote adjustments
 * 
 * ============================================================================
 * ORDER OF OPERATIONS (Deterministic & Decimal-Safe)
 * ============================================================================
 * 1. LINE VALIDATION & BASE SUBTOTAL:
 *    - Re-verify authentic positive prices (> 0) and valid integer quantities (> 0).
 *    - Calculate each line item's base subtotal (quantity * unitPrice) in base currency (INR).
 *    - Compute raw cart subtotal = sum(lineSubtotals).
 * 
 * 2. AUTOMATIC OFFERS (STOREWIDE / PROMOTIONS):
 *    - Filter active, within-window offers (validFrom <= now <= validUntil, isActive = true).
 *    - Match eligibility (minimum subtotal, target products/collections).
 *    - Sort by priority DESC.
 *    - If top priority offer is non-stackable, apply ONLY that offer.
 *    - If stackable, accumulate subsequent stackable offers up to cart subtotal.
 *    - Calculate allocated auto-offer discount.
 * 
 * 3. COUPON CODE VALIDATION & DISCOUNT:
 *    - Sanitize code: uppercase & whitespace-trimmed (case-insensitive).
 *    - Rate-limit coupon evaluation attempts to stop brute-force code guessing.
 *    - Validate window (startsAt, endsAt), global usageLimit, and active status.
 *    - Validate per-customer usageLimit against previous redemptions.
 *    - Validate firstOrderOnly constraint against buyer's historical order count.
 *    - Validate minSubtotal (in base currency or converted).
 *    - Filter eligible items based on scope (ALL, PRODUCTS, COLLECTIONS, CATEGORIES) and excludeSaleItems.
 *    - Validate stacking: if non-stackable auto-offers are active, reject or handle precedence.
 *    - Calculate discount:
 *        * PERCENT: eligibleBase * (value / 100), capped by maxDiscount if configured.
 *        * FIXED: value in base currency, capped at eligible subtotal.
 *        * FREE_SHIPPING: passes free-shipping entitlement to step 4.
 * 
 * 4. SHIPPING CALCULATION:
 *    - Match destination country to configured ShippingZone.
 *    - Match ShippingRate (FLAT, VALUE_BASED).
 *    - If coupon granted FREE_SHIPPING, or cart subtotal >= rate.freeOver: shipping = 0.
 *    - Else apply rate.price.
 * 
 * 5. TAX CALCULATION:
 *    - Match destination country / state to active TaxRule.
 *    - Export compliance: international destinations (country != 'IN') default to zero-rated export (0%).
 *    - Domestic (IN) defaults to standard GST (18%) unless specific state rules apply.
 *    - Inclusive vs Exclusive:
 *        * Inclusive: tax is extracted from product prices, does not increase customer total.
 *        * Exclusive: tax is added onto the subtotal + shipping.
 * 
 * 6. FX CONVERSION, ZERO-DECIMAL SUPPORT & ROUNDING:
 *    - Convert all base amounts (INR) to presentment currency via fxRate snapshot.
 *    - Apply ISO-4217 & Stripe rounding rules:
 *        * Standard currencies (INR, USD, EUR, GBP, AED, CAD, AUD): 2 decimal places (ROUND_HALF_UP).
 *        * Zero-decimal currencies (JPY, KRW, etc.): 0 decimal places (ROUND_HALF_UP).
 *    - Compute integer minor units (paise, cents, or whole yen) for Stripe / Razorpay charge APIs.
 *    - Bound final total: max(0, total).
 */

import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limiter";
import { getDestinationIncotermAdvisory } from "@/lib/incoterms";
import { getLiveFxRates } from "@/lib/currency/fx";

// ============================================================================
// CURRENCY CONSTANTS & STRIPE ISO-4217 COMPLIANCE
// ============================================================================

export const BASE_STORE_CURRENCY = "INR";

/**
 * Currencies that do not use decimal fractions (minor unit = 1 unit).
 * Per Stripe API documentation: https://stripe.com/docs/currencies#zero-decimal
 */
export const ZERO_DECIMAL_CURRENCIES = new Set([
    "BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW",
    "MGA", "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF",
]);

/**
 * Three-decimal currencies (minor unit = 1000 units).
 */
export const THREE_DECIMAL_CURRENCIES = new Set([
    "BHD", "JOD", "KWD", "OMR", "TND",
]);

export function getCurrencyDecimalPlaces(currency: string): number {
    const upper = currency.toUpperCase();
    if (ZERO_DECIMAL_CURRENCIES.has(upper)) return 0;
    if (THREE_DECIMAL_CURRENCIES.has(upper)) return 3;
    return 2;
}

export function getMinorUnitMultiplier(currency: string): number {
    const decimals = getCurrencyDecimalPlaces(currency);
    return Math.pow(10, decimals);
}

// Fallback rates if external exchange API is unavailable
export const DEFAULT_FALLBACK_RATES: Record<string, number> = {
    INR: 1.0,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0094,
    AED: 0.044,
    CAD: 0.016,
    AUD: 0.018,
    JPY: 1.85,
};

// ============================================================================
// DATA TYPES & INTERFACES
// ============================================================================

export interface PricingEngineLineItem {
    id: string; // CartItem ID or line index
    productId: string;
    variantId?: string | null;
    sku?: string | null;
    title: string;
    collectionId?: string | null;
    categoryId?: string | null;
    isCustom?: boolean;
    isSaleItem?: boolean;
    quantity: number;
    unitPrice: Prisma.Decimal | number | string; // in base currency (INR)
}

export interface PricingEngineCustomer {
    id?: string | null;
    email?: string | null;
    isFirstOrder?: boolean;
}

export interface CouponModelLike {
    id: string;
    code: string;
    type: "PERCENT" | "FIXED" | "FREE_SHIPPING";
    value: Prisma.Decimal | number | string;
    currency?: string | null;
    minSubtotal?: Prisma.Decimal | number | string | null;
    maxDiscount?: Prisma.Decimal | number | string | null;
    startsAt: Date;
    endsAt?: Date | null;
    usageLimit?: number | null;
    perCustomerLimit?: number | null;
    firstOrderOnly: boolean;
    appliesTo: "ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES";
    targetIds?: unknown; // string[]
    excludeSaleItems: boolean;
    stackable: boolean;
    isActive: boolean;
    redemptionsCount?: number;
    customerRedemptionsCount?: number;
}

export interface OfferModelLike {
    id: string;
    title: string;
    slug: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: Prisma.Decimal | number | string;
    validFrom: Date;
    validUntil: Date;
    productIds?: unknown; // string[]
    collectionIds?: unknown; // string[]
    isActive: boolean;
    autoApply: boolean;
    stackable: boolean;
    priority: number;
    minSubtotal?: Prisma.Decimal | number | string | null;
}

export interface ShippingRateModelLike {
    id: string;
    zoneId: string;
    name: string;
    type: "FLAT" | "WEIGHT_BASED" | "VALUE_BASED" | "WEIGHT" | "SUBTOTAL" | "QUOTE";
    minValue?: Prisma.Decimal | number | string | null;
    maxValue?: Prisma.Decimal | number | string | null;
    price: Prisma.Decimal | number | string;
    currency: string;
    freeOver?: Prisma.Decimal | number | string | null;
    etaMinDays?: number | null;
    etaMaxDays?: number | null;
    insuranceText?: string | null;
    description?: string | null;
    requiresQuote?: boolean;
    sortOrder: number;
}

export interface TaxRuleModelLike {
    id: string;
    region: string;
    name: string;
    rate: Prisma.Decimal | number | string; // e.g. 0.1800 for 18%
    appliesTo: string;
    inclusive: boolean;
    isActive: boolean;
}

export interface PricingEngineContext {
    coupon?: CouponModelLike | null;
    autoOffers?: OfferModelLike[];
    shippingRates?: ShippingRateModelLike[];
    taxRules?: TaxRuleModelLike[];
    fxRates?: Record<string, number>;
    previousOrderCount?: number;
    now?: Date;
}

export interface PricingEngineInput {
    lines: PricingEngineLineItem[];
    destinationCountry?: string | null; // ISO-2, e.g. "IN", "US", "AE", "GB"
    destinationState?: string | null; // e.g. "UP", "NY"
    currency?: string; // ISO-4217, defaults to "INR"
    couponCode?: string | null;
    customer?: PricingEngineCustomer | null;
    shippingRateId?: string | null;
    fxRateOverride?: number | null;
    ipAddress?: string | null;
    context?: PricingEngineContext; // For pure testing or pre-fetched DB records
}

export interface CalculatedLinePrice {
    lineId: string;
    productId: string;
    variantId?: string | null;
    quantity: number;
    unitPrice: Prisma.Decimal; // in presentment currency
    unitPriceBase: Prisma.Decimal; // in base currency (INR)
    lineSubtotal: Prisma.Decimal;
    lineDiscount: Prisma.Decimal;
    lineOfferDiscount: Prisma.Decimal; // auto-offer share only (excludes coupon), for strike-through display
    lineTotal: Prisma.Decimal;
}

export interface AppliedOfferSummary {
    id: string;
    title: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    amount: Prisma.Decimal; // in presentment currency
    amountBase: Prisma.Decimal; // in base currency
    stackable: boolean;
}

export interface CouponValidationResult {
    code: string;
    isValid: boolean;
    rejectionReason?: string;
    couponId?: string;
    type?: "PERCENT" | "FIXED" | "FREE_SHIPPING";
    value?: number;
    discountAmount: Prisma.Decimal; // in presentment currency
    discountAmountBase: Prisma.Decimal; // in base currency
    freeShipping: boolean;
}

export interface ShippingCalculationResult {
    rateId?: string | null;
    name: string;
    price: Prisma.Decimal; // in presentment currency
    priceBase: Prisma.Decimal; // in base currency
    isFree: boolean;
    freeReason?: "RULE" | "COUPON" | null;
    etaMinDays?: number | null;
    etaMaxDays?: number | null;
    insuranceText?: string | null;
    requiresQuote?: boolean;
    description?: string | null;
}

export interface TaxLine {
    code: string;
    name: string;
    rate: number; // e.g. 0.09 for 9%
    amount: Prisma.Decimal; // in presentment currency
    amountBase: Prisma.Decimal; // in base currency
    inclusive: boolean;
    note?: string;
}

export interface TaxCalculationResult {
    ruleId?: string | null;
    name: string;
    rate: number; // e.g. 0.18 for 18%
    amount: Prisma.Decimal; // in presentment currency
    amountBase: Prisma.Decimal; // in base currency
    inclusive: boolean;
    lines: TaxLine[];
    isExportLut: boolean;
    caConfirmed: boolean;
    notice?: string;
}

export interface PricingEngineResult {
    currency: string;
    baseCurrency: string;
    fxRate: number;
    lines: CalculatedLinePrice[];
    subtotal: Prisma.Decimal;
    discountTotal: Prisma.Decimal;
    autoOffers: AppliedOfferSummary[];
    coupon: CouponValidationResult | null;
    shipping: ShippingCalculationResult;
    tax: TaxCalculationResult;
    total: Prisma.Decimal;
    minorUnits: {
        currency: string;
        subtotal: number;
        discountTotal: number;
        shipping: number;
        tax: number;
        total: number;
    };
    breakdown: {
        subtotalFormatted: string;
        discountTotalFormatted: string;
        shippingFormatted: string;
        taxFormatted: string;
        totalFormatted: string;
        taxLines: Array<{
            name: string;
            rateFormatted: string;
            amountFormatted: string;
            amount: number;
            inclusive: boolean;
            note?: string;
        }>;
        dutiesNotice: string;
    };
}

// ============================================================================
// PURE ENGINE IMPLEMENTATION
// ============================================================================

/**
 * Pure calculation function: 100% deterministic, zero DB calls, arbitrary-precision Decimal math.
 */
export function calculatePricingPure(
    input: PricingEngineInput,
    context: PricingEngineContext = {}
): PricingEngineResult {
    const now = context.now || new Date();
    const currency = (input.currency || BASE_STORE_CURRENCY).toUpperCase();
    const decimals = getCurrencyDecimalPlaces(currency);
    const roundMode = Prisma.Decimal.ROUND_HALF_UP;

    // Resolve FX rate
    const rates = context.fxRates || DEFAULT_FALLBACK_RATES;
    const fxRate = input.fxRateOverride && input.fxRateOverride > 0
        ? input.fxRateOverride
        : (rates[currency] || 1.0);
    const fxDecimal = new Prisma.Decimal(fxRate);

    // Helpers for conversion and rounding
    const toPresentment = (baseAmount: Prisma.Decimal): Prisma.Decimal => {
        return baseAmount.mul(fxDecimal).toDecimalPlaces(decimals, roundMode);
    };

    // ------------------------------------------------------------------------
    // STEP 1: LINE ITEMS & BASE SUBTOTAL
    // ------------------------------------------------------------------------
    const validLines = (input.lines || []).filter(
        (l) => l.quantity > 0 && new Prisma.Decimal(l.unitPrice ?? (l as any).price ?? 0).isPositive()
    );

    let rawBaseSubtotal = new Prisma.Decimal(0);
    const calculatedLines: CalculatedLinePrice[] = validLines.map((line) => {
        const unitBase = new Prisma.Decimal(line.unitPrice ?? (line as any).price ?? 0);
        const qtyDec = new Prisma.Decimal(line.quantity);
        const lineBaseSubtotal = unitBase.mul(qtyDec);
        rawBaseSubtotal = rawBaseSubtotal.add(lineBaseSubtotal);

        const unitPresentment = toPresentment(unitBase);
        const lineSubtotalPresentment = unitPresentment.mul(qtyDec).toDecimalPlaces(decimals, roundMode);

        return {
            lineId: line.id,
            productId: line.productId,
            variantId: line.variantId,
            quantity: line.quantity,
            unitPrice: unitPresentment,
            unitPriceBase: unitBase,
            lineSubtotal: lineSubtotalPresentment,
            lineDiscount: new Prisma.Decimal(0),
            lineOfferDiscount: new Prisma.Decimal(0),
            lineTotal: lineSubtotalPresentment,
        };
    });

    const presentmentSubtotal = toPresentment(rawBaseSubtotal);

    // Reconcile lineSubtotals so sum(lineSubtotal) === presentmentSubtotal (eliminates 1-cent rounding residue)
    if (calculatedLines.length > 0) {
        let sumLines = new Prisma.Decimal(0);
        calculatedLines.forEach((l) => { sumLines = sumLines.add(l.lineSubtotal); });
        const residue = presentmentSubtotal.sub(sumLines);
        if (!residue.isZero()) {
            const lastLine = calculatedLines[calculatedLines.length - 1];
            lastLine.lineSubtotal = lastLine.lineSubtotal.add(residue);
            lastLine.lineTotal = lastLine.lineSubtotal;
        }
    }

    // If cart has no valid lines, return zeroed result immediately
    if (calculatedLines.length === 0) {
        return createZeroResult(currency, fxRate);
    }

    // ------------------------------------------------------------------------
    // STEP 2: AUTOMATIC OFFERS (STOREWIDE / PROMOTIONS)
    // ------------------------------------------------------------------------
    const appliedAutoOffers: AppliedOfferSummary[] = [];
    let autoOfferDiscountBase = new Prisma.Decimal(0);

    const availableOffers = (context.autoOffers || [])
        .filter((offer) => {
            if (!offer.isActive || !offer.autoApply) return false;
            if (offer.validFrom > now || offer.validUntil < now) return false;
            if (offer.minSubtotal && rawBaseSubtotal.lessThan(new Prisma.Decimal(offer.minSubtotal))) {
                return false;
            }
            return true;
        })
        .sort((a, b) => b.priority - a.priority);

    let hasNonStackableApplied = false;

    for (const offer of availableOffers) {
        if (hasNonStackableApplied) break;

        // Determine eligible base amount for this offer
        let eligibleBase = new Prisma.Decimal(0);
        const eligible: Array<{ idx: number; base: Prisma.Decimal }> = [];
        const productIds = Array.isArray(offer.productIds) ? (offer.productIds as string[]) : null;
        const collectionIds = Array.isArray(offer.collectionIds) ? (offer.collectionIds as string[]) : null;

        for (const [idx, line] of validLines.entries()) {
            const matchesProduct = !productIds || productIds.length === 0 || productIds.includes(line.productId);
            const matchesCollection = !collectionIds || collectionIds.length === 0 || (line.collectionId && collectionIds.includes(line.collectionId));

            if (matchesProduct && matchesCollection) {
                const lineBase = new Prisma.Decimal(line.unitPrice ?? (line as any).price ?? 0).mul(line.quantity);
                eligibleBase = eligibleBase.add(lineBase);
                eligible.push({ idx, base: lineBase });
            }
        }

        if (eligibleBase.isZero()) continue;

        let discountBase = new Prisma.Decimal(0);
        const discValueDec = new Prisma.Decimal(offer.discountValue);

        if (offer.discountType === "PERCENTAGE") {
            discountBase = eligibleBase.mul(discValueDec).div(100);
        } else {
            discountBase = Prisma.Decimal.min(discValueDec, eligibleBase);
        }

        // Do not exceed remaining subtotal
        const remainingBase = rawBaseSubtotal.sub(autoOfferDiscountBase);
        discountBase = Prisma.Decimal.min(discountBase, remainingBase);

        if (discountBase.greaterThan(0)) {
            // Split this offer's discount across the lines it applies to (last one takes rounding residue)
            const offerPresentment = toPresentment(discountBase);
            let allocated = new Prisma.Decimal(0);
            eligible.forEach((e, i) => {
                const share = i === eligible.length - 1
                    ? offerPresentment.sub(allocated)
                    : offerPresentment.mul(e.base).div(eligibleBase).toDecimalPlaces(decimals, roundMode);
                allocated = allocated.add(share);
                const cl = calculatedLines[e.idx];
                cl.lineOfferDiscount = Prisma.Decimal.min(cl.lineSubtotal, cl.lineOfferDiscount.add(share));
            });
            autoOfferDiscountBase = autoOfferDiscountBase.add(discountBase);
            appliedAutoOffers.push({
                id: offer.id,
                title: offer.title,
                discountType: offer.discountType,
                discountValue: discValueDec.toNumber(),
                amount: toPresentment(discountBase),
                amountBase: discountBase.toDecimalPlaces(2, roundMode),
                stackable: offer.stackable,
            });

            if (!offer.stackable) {
                hasNonStackableApplied = true;
            }
        }
    }

    // ------------------------------------------------------------------------
    // STEP 3: COUPON CODE VALIDATION & DISCOUNT
    // ------------------------------------------------------------------------
    let couponResult: CouponValidationResult | null = null;
    let couponDiscountBase = new Prisma.Decimal(0);
    let grantsFreeShipping = false;

    if (input.couponCode && input.couponCode.trim()) {
        const cleanCode = input.couponCode.trim().toUpperCase();
        const coupon = context.coupon;

        if (!coupon || coupon.code.toUpperCase() !== cleanCode) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "Invalid coupon code.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (!coupon.isActive) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "This coupon is no longer active.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (coupon.startsAt > now) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "This coupon is not yet active.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (coupon.endsAt && coupon.endsAt < now) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "This coupon has expired.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && (coupon.redemptionsCount || 0) >= coupon.usageLimit) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "This coupon has reached its maximum total usage limit.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (
            coupon.perCustomerLimit !== null &&
            coupon.perCustomerLimit !== undefined &&
            (coupon.customerRedemptionsCount || 0) >= coupon.perCustomerLimit
        ) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "You have already used this coupon the maximum allowed number of times.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else if (coupon.firstOrderOnly && ((context.previousOrderCount || 0) > 0 || ((input.customer as any)?.previousOrderCount || 0) > 0)) {
            couponResult = {
                code: cleanCode,
                isValid: false,
                rejectionReason: "This coupon is valid for first-time buyers only.",
                discountAmount: new Prisma.Decimal(0),
                discountAmountBase: new Prisma.Decimal(0),
                freeShipping: false,
            };
        } else {
            // Check minSubtotal requirement
            let minSubtotalReq = new Prisma.Decimal(0);
            if (coupon.minSubtotal) {
                minSubtotalReq = new Prisma.Decimal(coupon.minSubtotal);
                // If coupon currency differs from base (e.g. coupon in USD but base in INR)
                if (coupon.currency && coupon.currency.toUpperCase() !== BASE_STORE_CURRENCY) {
                    const cRate = rates[coupon.currency.toUpperCase()] || 1.0;
                    minSubtotalReq = minSubtotalReq.div(cRate);
                }
            }

            if (minSubtotalReq.greaterThan(0) && rawBaseSubtotal.lessThan(minSubtotalReq)) {
                const reqPresentment = toPresentment(minSubtotalReq);
                couponResult = {
                    code: cleanCode,
                    isValid: false,
                    rejectionReason: `Minimum order amount of ${reqPresentment.toFixed(decimals)} ${currency} required for this coupon.`,
                    discountAmount: new Prisma.Decimal(0),
                    discountAmountBase: new Prisma.Decimal(0),
                    freeShipping: false,
                };
            } else {
                // Determine eligible lines for scope & sale item exclusions
                let eligibleBase = new Prisma.Decimal(0);
                const targetIds = Array.isArray(coupon.targetIds) ? (coupon.targetIds as string[]) : [];

                for (const line of input.lines) {
                    if (coupon.excludeSaleItems && line.isSaleItem) {
                        continue;
                    }

                    let matchesScope = false;
                    switch (coupon.appliesTo) {
                        case "ALL":
                            matchesScope = true;
                            break;
                        case "PRODUCTS":
                            matchesScope = targetIds.includes(line.productId);
                            break;
                        case "COLLECTIONS":
                            matchesScope = Boolean(line.collectionId && targetIds.includes(line.collectionId));
                            break;
                        case "CATEGORIES":
                            matchesScope = Boolean(line.categoryId && targetIds.includes(line.categoryId));
                            break;
                        default:
                            matchesScope = true;
                    }

                    if (matchesScope) {
                        eligibleBase = eligibleBase.add(new Prisma.Decimal(line.unitPrice ?? (line as any).price ?? 0).mul(line.quantity));
                    }
                }

                if (eligibleBase.isZero()) {
                    couponResult = {
                        code: cleanCode,
                        isValid: false,
                        rejectionReason: "None of the items in your cart are eligible for this coupon.",
                        discountAmount: new Prisma.Decimal(0),
                        discountAmountBase: new Prisma.Decimal(0),
                        freeShipping: false,
                    };
                } else {
                    // Valid coupon! Calculate discount based on type
                    const couponValDec = new Prisma.Decimal(coupon.value);
                    if (coupon.type === "FREE_SHIPPING") {
                        if (hasNonStackableApplied && !coupon.stackable) {
                            const promoTitle = appliedAutoOffers[0]?.title || "existing promotions";
                            couponResult = {
                                code: cleanCode,
                                isValid: false,
                                rejectionReason: `This coupon cannot be combined with ${promoTitle}.`,
                                discountAmount: new Prisma.Decimal(0),
                                discountAmountBase: new Prisma.Decimal(0),
                                freeShipping: false,
                            };
                        } else {
                            grantsFreeShipping = true;
                            couponResult = {
                                code: cleanCode,
                                isValid: true,
                                couponId: coupon.id,
                                type: "FREE_SHIPPING",
                                value: 0,
                                discountAmount: new Prisma.Decimal(0),
                                discountAmountBase: new Prisma.Decimal(0),
                                freeShipping: true,
                            };
                        }
                    } else if (coupon.type === "PERCENT") {
                        let disc = eligibleBase.mul(couponValDec).div(100);
                        if (coupon.maxDiscount) {
                            let maxDiscBase = new Prisma.Decimal(coupon.maxDiscount);
                            if (coupon.currency && coupon.currency.toUpperCase() !== BASE_STORE_CURRENCY) {
                                const cRate = rates[coupon.currency.toUpperCase()] || 1.0;
                                maxDiscBase = maxDiscBase.div(cRate);
                            }
                            disc = Prisma.Decimal.min(disc, maxDiscBase);
                        }

                        if (hasNonStackableApplied && !coupon.stackable) {
                            if (disc.greaterThan(autoOfferDiscountBase)) {
                                // User coupon provides greater savings than automatic promotion: overrule auto-offer
                                appliedAutoOffers.length = 0;
                                autoOfferDiscountBase = new Prisma.Decimal(0);
                                couponDiscountBase = Prisma.Decimal.min(disc, rawBaseSubtotal);
                                couponResult = {
                                    code: cleanCode,
                                    isValid: true,
                                    couponId: coupon.id,
                                    type: "PERCENT",
                                    value: couponValDec.toNumber(),
                                    discountAmount: toPresentment(couponDiscountBase),
                                    discountAmountBase: couponDiscountBase.toDecimalPlaces(2, roundMode),
                                    freeShipping: false,
                                };
                            } else {
                                const promoTitle = appliedAutoOffers[0]?.title || "existing promotions";
                                couponResult = {
                                    code: cleanCode,
                                    isValid: false,
                                    rejectionReason: `This coupon cannot be combined with existing promotions (${promoTitle}).`,
                                    discountAmount: new Prisma.Decimal(0),
                                    discountAmountBase: new Prisma.Decimal(0),
                                    freeShipping: false,
                                };
                            }
                        } else {
                            // Bound by remaining subtotal
                            const remaining = rawBaseSubtotal.sub(autoOfferDiscountBase);
                            couponDiscountBase = Prisma.Decimal.min(disc, remaining);

                            couponResult = {
                                code: cleanCode,
                                isValid: true,
                                couponId: coupon.id,
                                type: "PERCENT",
                                value: couponValDec.toNumber(),
                                discountAmount: toPresentment(couponDiscountBase),
                                discountAmountBase: couponDiscountBase.toDecimalPlaces(2, roundMode),
                                freeShipping: false,
                            };
                        }
                    } else if (coupon.type === "FIXED") {
                        let fixedBase = couponValDec;
                        if (coupon.currency && coupon.currency.toUpperCase() !== BASE_STORE_CURRENCY) {
                            const cRate = rates[coupon.currency.toUpperCase()] || 1.0;
                            fixedBase = fixedBase.div(cRate);
                        }
                        const disc = Prisma.Decimal.min(fixedBase, eligibleBase);

                        if (hasNonStackableApplied && !coupon.stackable) {
                            if (disc.greaterThan(autoOfferDiscountBase)) {
                                appliedAutoOffers.length = 0;
                                autoOfferDiscountBase = new Prisma.Decimal(0);
                                couponDiscountBase = Prisma.Decimal.min(disc, rawBaseSubtotal);
                                couponResult = {
                                    code: cleanCode,
                                    isValid: true,
                                    couponId: coupon.id,
                                    type: "FIXED",
                                    value: couponValDec.toNumber(),
                                    discountAmount: toPresentment(couponDiscountBase),
                                    discountAmountBase: couponDiscountBase.toDecimalPlaces(2, roundMode),
                                    freeShipping: false,
                                };
                            } else {
                                const promoTitle = appliedAutoOffers[0]?.title || "existing promotions";
                                couponResult = {
                                    code: cleanCode,
                                    isValid: false,
                                    rejectionReason: `This coupon cannot be combined with existing promotions (${promoTitle}).`,
                                    discountAmount: new Prisma.Decimal(0),
                                    discountAmountBase: new Prisma.Decimal(0),
                                    freeShipping: false,
                                };
                            }
                        } else {
                            const remaining = rawBaseSubtotal.sub(autoOfferDiscountBase);
                            couponDiscountBase = Prisma.Decimal.min(disc, remaining);

                            couponResult = {
                                code: cleanCode,
                                isValid: true,
                                couponId: coupon.id,
                                type: "FIXED",
                                value: couponValDec.toNumber(),
                                discountAmount: toPresentment(couponDiscountBase),
                                discountAmountBase: couponDiscountBase.toDecimalPlaces(2, roundMode),
                                freeShipping: false,
                            };
                        }
                    }
                }
            }
        }
    }

    const totalDiscountBase = autoOfferDiscountBase.add(couponDiscountBase);
    const presentmentDiscountTotal = toPresentment(totalDiscountBase);

    // Distribute discount proportionally across lines for itemized accounting
    if (rawBaseSubtotal.greaterThan(0) && totalDiscountBase.greaterThan(0)) {
        let allocatedPresentmentTotal = new Prisma.Decimal(0);
        calculatedLines.forEach((line, index) => {
            if (index === calculatedLines.length - 1) {
                // Last item takes rounding residue
                const residue = presentmentDiscountTotal.sub(allocatedPresentmentTotal);
                line.lineDiscount = Prisma.Decimal.max(new Prisma.Decimal(0), residue);
            } else {
                const ratio = line.lineSubtotal.div(presentmentSubtotal);
                line.lineDiscount = presentmentDiscountTotal.mul(ratio).toDecimalPlaces(decimals, roundMode);
                allocatedPresentmentTotal = allocatedPresentmentTotal.add(line.lineDiscount);
            }
            line.lineTotal = Prisma.Decimal.max(new Prisma.Decimal(0), line.lineSubtotal.sub(line.lineDiscount));
        });
    }

    // ------------------------------------------------------------------------
    // STEP 4: SHIPPING CALCULATION (Worldwide Complimentary Delivery Policy)
    // ------------------------------------------------------------------------
    const isDomestic = !input.destinationCountry || input.destinationCountry.toUpperCase() === "IN";
    const shippingRates = context.shippingRates || [];
    let selectedRate = shippingRates.find((r) => r.id === input.shippingRateId);
    if (!selectedRate && shippingRates.length > 0) {
        selectedRate = shippingRates[0];
    }

    const defaultShippingRateName = isDomestic
        ? "Complimentary Domestic Express (BlueDart / DTDC)"
        : "Complimentary International Express (DHL / FedEx DAP)";
    const defaultShippingDescription = isDomestic
        ? "Insured domestic express surface/air courier dispatched directly from Bhadohi atelier"
        : "Premium air express courier dispatched directly from Bhadohi atelier delivered under DAP terms";
    const defaultInsuranceText = "Optional transit insurance available prior to dispatch upon request";

    let shippingResult: ShippingCalculationResult = {
        rateId: selectedRate?.id || (isDomestic ? "default_domestic" : "default_international"),
        name: selectedRate?.name || defaultShippingRateName,
        price: new Prisma.Decimal(0),
        priceBase: new Prisma.Decimal(0),
        isFree: true,
        freeReason: grantsFreeShipping ? "COUPON" : "RULE",
        etaMinDays: selectedRate?.etaMinDays ?? (isDomestic ? 3 : 4),
        etaMaxDays: selectedRate?.etaMaxDays ?? (isDomestic ? 7 : 8),
        insuranceText: selectedRate?.insuranceText || defaultInsuranceText,
        requiresQuote: false,
        description: selectedRate?.description || defaultShippingDescription,
    };

    // ------------------------------------------------------------------------
    // STEP 5: TAX CALCULATION
    // ------------------------------------------------------------------------
    const destCountry = (input.destinationCountry || "IN").toUpperCase();
    const destState = (input.destinationState || "").toUpperCase().trim();
    // isDomestic already defined in Step 4

    let taxResult: TaxCalculationResult = {
        ruleId: null,
        name: "Tax",
        rate: 0,
        amount: new Prisma.Decimal(0),
        amountBase: new Prisma.Decimal(0),
        inclusive: false,
        lines: [],
        isExportLut: !isDomestic,
        caConfirmed: false,
    };

    // Match explicit tax rule from context or database
    const matchedRule = (context.taxRules || []).find(
        (r) => r.isActive && (r.region.toUpperCase() === destCountry || r.region.toUpperCase() === `${destCountry}-${destState}` || r.region.toUpperCase() === "ALL")
    );

    const taxableBase = rawBaseSubtotal.sub(totalDiscountBase);

    if (matchedRule) {
        const ruleRate = new Prisma.Decimal(matchedRule.rate).toNumber();
        const ruleDec = new Prisma.Decimal(matchedRule.rate);
        taxResult.ruleId = matchedRule.id;
        taxResult.name = matchedRule.name;
        taxResult.rate = ruleRate;
        taxResult.inclusive = matchedRule.inclusive;
        taxResult.caConfirmed = true; // Rule entered in admin with CA oversight

        let taxBase = new Prisma.Decimal(0);
        if (matchedRule.inclusive) {
            // Inclusive tax: Tax = Subtotal * (Rate / (1 + Rate))
            const divisor = new Prisma.Decimal(1).add(ruleDec);
            taxBase = taxableBase.mul(ruleDec).div(divisor);
        } else {
            // Exclusive tax: Tax = Subtotal * Rate
            taxBase = taxableBase.mul(ruleDec);
        }

        taxResult.amountBase = taxBase.toDecimalPlaces(2, roundMode);
        taxResult.amount = toPresentment(taxBase);

        // Build itemized tax lines
        if (ruleRate === 0 || matchedRule.name.toLowerCase().includes("export") || matchedRule.name.toLowerCase().includes("lut")) {
            taxResult.isExportLut = true;
            taxResult.lines = [
                {
                    code: "LUT_0",
                    name: "Zero-Rated Export (LUT under Sec 16 IGST Act)",
                    rate: 0,
                    amount: new Prisma.Decimal(0),
                    amountBase: new Prisma.Decimal(0),
                    inclusive: false,
                    note: "Export supply of handcrafted rugs under Letter of Undertaking without payment of IGST.",
                },
            ];
        } else if (isDomestic) {
            // Indian GST breakdown: Intrastate (UP to UP) = CGST + SGST; Interstate = IGST
            // Origin fulfillment facility is in Bhadohi, Uttar Pradesh (UP)
            const isIntraState = destState === "UP" || destState === "UTTAR PRADESH";
            if (isIntraState && ruleRate === 0.18) {
                const halfTax = taxResult.amount.div(2).toDecimalPlaces(decimals, roundMode);
                const halfBase = taxResult.amountBase.div(2).toDecimalPlaces(2, roundMode);
                taxResult.lines = [
                    {
                        code: "CGST_9",
                        name: "Central GST (CGST 9%)",
                        rate: 0.09,
                        amount: halfTax,
                        amountBase: halfBase,
                        inclusive: matchedRule.inclusive,
                        note: "Intra-state supply within Uttar Pradesh (HSN 5701/5702).",
                    },
                    {
                        code: "SGST_9",
                        name: "State GST (SGST 9%)",
                        rate: 0.09,
                        amount: halfTax,
                        amountBase: halfBase,
                        inclusive: matchedRule.inclusive,
                        note: "Intra-state supply within Uttar Pradesh (HSN 5701/5702).",
                    },
                ];
            } else {
                taxResult.lines = [
                    {
                        code: isDomestic ? "IGST_18" : "TAX",
                        name: matchedRule.name,
                        rate: ruleRate,
                        amount: taxResult.amount,
                        amountBase: taxResult.amountBase,
                        inclusive: matchedRule.inclusive,
                        note: isDomestic ? "Inter-state supply of handcrafted carpets (HSN 5701/5702)." : undefined,
                    },
                ];
            }
        } else {
            taxResult.lines = [
                {
                    code: "DEST_TAX",
                    name: matchedRule.name,
                    rate: ruleRate,
                    amount: taxResult.amount,
                    amountBase: taxResult.amountBase,
                    inclusive: matchedRule.inclusive,
                },
            ];
        }
    } else if (isDomestic) {
        // Fallback Domestic GST: 18% inclusive
        // TODO_CONFIRM with Chartered Accountant
        const gstRate = 0.18;
        taxResult.name = "GST (18% inclusive)";
        taxResult.rate = gstRate;
        taxResult.inclusive = true;
        taxResult.caConfirmed = false;
        taxResult.notice = "TODO_CONFIRM with CA: Verify HSN 5701/5702 classification and state composite tax rules.";

        const taxBase = taxableBase.mul(gstRate).div(1 + gstRate);
        taxResult.amountBase = taxBase.toDecimalPlaces(2, roundMode);
        taxResult.amount = toPresentment(taxBase);

        const isIntraState = destState === "UP" || destState === "UTTAR PRADESH";
        if (isIntraState) {
            const halfTax = taxResult.amount.div(2).toDecimalPlaces(decimals, roundMode);
            const halfBase = taxResult.amountBase.div(2).toDecimalPlaces(2, roundMode);
            taxResult.lines = [
                {
                    code: "CGST_9",
                    name: "Central GST (CGST 9% inclusive)",
                    rate: 0.09,
                    amount: halfTax,
                    amountBase: halfBase,
                    inclusive: true,
                    note: "TODO_CONFIRM with CA: Intra-state UP rate.",
                },
                {
                    code: "SGST_9",
                    name: "State GST (SGST 9% inclusive)",
                    rate: 0.09,
                    amount: halfTax,
                    amountBase: halfBase,
                    inclusive: true,
                    note: "TODO_CONFIRM with CA: Intra-state UP rate.",
                },
            ];
        } else {
            taxResult.lines = [
                {
                    code: "IGST_18",
                    name: "Integrated GST (IGST 18% inclusive)",
                    rate: 0.18,
                    amount: taxResult.amount,
                    amountBase: taxResult.amountBase,
                    inclusive: true,
                    note: "TODO_CONFIRM with CA: Inter-state statutory schedule.",
                },
            ];
        }
    } else {
        // International exports: Zero-Rated Export / LUT
        // TODO_CONFIRM with Chartered Accountant: verify active LUT filing for FY
        taxResult.name = "Zero-Rated Export (LUT)";
        taxResult.rate = 0;
        taxResult.inclusive = false;
        taxResult.amountBase = new Prisma.Decimal(0);
        taxResult.amount = new Prisma.Decimal(0);
        taxResult.isExportLut = true;
        taxResult.caConfirmed = false;
        taxResult.notice = "TODO_CONFIRM with CA: Verify active Letter of Undertaking (LUT) on GST Portal for physical export zero-rating.";
        taxResult.lines = [
            {
                code: "LUT_EXPORT",
                name: "Zero-Rated Export (LUT under Sec 16 IGST Act)",
                rate: 0,
                amount: new Prisma.Decimal(0),
                amountBase: new Prisma.Decimal(0),
                inclusive: false,
                note: "Export of goods out of India under LUT without payment of integrated tax.",
            },
        ];
    }
    // STEP 6: FINAL TOTAL & MINOR UNITS
    // ------------------------------------------------------------------------
    let finalTotal = presentmentSubtotal.sub(presentmentDiscountTotal).add(shippingResult.price);
    if (!taxResult.inclusive) {
        finalTotal = finalTotal.add(taxResult.amount);
    }
    // Floor total at zero
    finalTotal = Prisma.Decimal.max(new Prisma.Decimal(0), finalTotal);

    const multiplier = getMinorUnitMultiplier(currency);

    const minorUnits = {
        currency,
        subtotal: Math.round(presentmentSubtotal.toNumber() * multiplier),
        discountTotal: Math.round(presentmentDiscountTotal.toNumber() * multiplier),
        shipping: Math.round(shippingResult.price.toNumber() * multiplier),
        tax: Math.round(taxResult.amount.toNumber() * multiplier),
        total: Math.round(finalTotal.toNumber() * multiplier),
    };

    const incotermAdvisory = getDestinationIncotermAdvisory(input.destinationCountry);

    const breakdown = {
        subtotalFormatted: formatCurrencyString(presentmentSubtotal.toNumber(), currency, decimals),
        discountTotalFormatted: formatCurrencyString(presentmentDiscountTotal.toNumber(), currency, decimals),
        shippingFormatted: shippingResult.isFree
            ? "Free"
            : formatCurrencyString(shippingResult.price.toNumber(), currency, decimals),
        taxFormatted: taxResult.inclusive
            ? `${formatCurrencyString(taxResult.amount.toNumber(), currency, decimals)} (incl.)`
            : formatCurrencyString(taxResult.amount.toNumber(), currency, decimals),
        totalFormatted: formatCurrencyString(finalTotal.toNumber(), currency, decimals),
        taxLines: taxResult.lines.map((l) => ({
            name: l.name,
            rateFormatted: `${(l.rate * 100).toFixed(l.rate === 0 ? 0 : 1)}%`,
            amountFormatted: formatCurrencyString(l.amount.toNumber(), currency, decimals),
            amount: l.amount.toNumber(),
            inclusive: l.inclusive,
            note: l.note,
        })),
        dutiesNotice: incotermAdvisory.dutiesNotice,
    };

    return {
        currency,
        baseCurrency: BASE_STORE_CURRENCY,
        fxRate,
        lines: calculatedLines,
        subtotal: presentmentSubtotal,
        discountTotal: presentmentDiscountTotal,
        autoOffers: appliedAutoOffers,
        coupon: couponResult,
        shipping: shippingResult,
        tax: taxResult,
        total: finalTotal,
        minorUnits,
        breakdown,
    };
}

// ============================================================================
// CONTEXT-RESOLVING ENGINE (DATABASE BACKED)
// ============================================================================

/**
 * High-level pricing orchestrator used by Cart, Checkout, and Admin.
 * Fetches active offers, coupon, shipping zones, tax rules, and FX rates from the database.
 */
export async function calculatePricing(
    input: PricingEngineInput
): Promise<PricingEngineResult> {
    // If pure context was passed directly, skip DB lookups (useful for pure tests/simulations)
    if (input.context) {
        return calculatePricingPure(input, input.context);
    }

    const now = new Date();
    const destCountry = (input.destinationCountry || "IN").toUpperCase();
    const liveFxRates = await getLiveFxRates();

    // 1. Rate-limit coupon attempts if a coupon code is supplied
    if (input.couponCode && input.couponCode.trim()) {
        const rateKey = `coupon_try:${input.ipAddress || input.customer?.id || input.customer?.email || "anonymous"}`;
        const limitCheck = await checkRateLimit(rateKey, { maxRequests: 10, windowSeconds: 60 });
        if (!limitCheck.success) {
            const cleanCode = input.couponCode.trim().toUpperCase();
            return calculatePricingPure(input, {
                coupon: {
                    id: "rate_limited",
                    code: cleanCode,
                    type: "PERCENT",
                    value: 0,
                    startsAt: now,
                    firstOrderOnly: false,
                    appliesTo: "ALL",
                    excludeSaleItems: false,
                    stackable: false,
                    isActive: false,
                },
                now,
                fxRates: liveFxRates,
            });
        }
    }

    // 2. Fetch Coupon from DB if code provided
    let dbCoupon: CouponModelLike | null = null;
    let customerRedemptionsCount = 0;
    let previousOrderCount = 0;

    if (input.couponCode && input.couponCode.trim()) {
        const cleanCode = input.couponCode.trim().toUpperCase();
        const found = await db.coupon.findFirst({
            where: { code: cleanCode },
            include: {
                _count: {
                    select: { redemptions: true },
                },
            },
        });

        if (found) {
            // Count redemptions by this user/email
            if (input.customer?.id || input.customer?.email) {
                customerRedemptionsCount = await db.couponRedemption.count({
                    where: {
                        couponId: found.id,
                        OR: [
                            ...(input.customer.id ? [{ userId: input.customer.id }] : []),
                            ...(input.customer.email ? [{ email: input.customer.email }] : []),
                        ],
                    },
                });
            }

            dbCoupon = {
                id: found.id,
                code: found.code,
                type: found.type as "PERCENT" | "FIXED" | "FREE_SHIPPING",
                value: found.value,
                currency: found.currency,
                minSubtotal: found.minSubtotal,
                maxDiscount: found.maxDiscount,
                startsAt: found.startsAt,
                endsAt: found.endsAt,
                usageLimit: found.usageLimit,
                perCustomerLimit: found.perCustomerLimit,
                firstOrderOnly: found.firstOrderOnly,
                appliesTo: found.appliesTo as "ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES",
                targetIds: found.targetIds,
                excludeSaleItems: found.excludeSaleItems,
                stackable: found.stackable,
                isActive: found.isActive,
                redemptionsCount: found._count.redemptions,
                customerRedemptionsCount,
            };
        } else {
            // Also accept active promotional offer title or slug as a coupon code
            const rawOffer = await (db.offer as any).findFirst({
                where: {
                    isActive: true,
                    validFrom: { lte: now },
                    validUntil: { gte: now },
                    OR: [
                        { slug: cleanCode.toLowerCase() },
                        { title: cleanCode },
                        { slug: cleanCode.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() },
                    ],
                },
            });

            if (rawOffer) {
                const offerObj = rawOffer as any;
                dbCoupon = {
                    id: offerObj.id,
                    code: offerObj.title || cleanCode,
                    type: offerObj.discountType === "PERCENTAGE" ? "PERCENT" : "FIXED",
                    value: offerObj.discountValue,
                    currency: "INR",
                    minSubtotal: offerObj.minSubtotal,
                    maxDiscount: null,
                    startsAt: offerObj.validFrom,
                    endsAt: offerObj.validUntil,
                    usageLimit: null,
                    perCustomerLimit: null,
                    firstOrderOnly: false,
                    appliesTo: "ALL",
                    targetIds: offerObj.productIds,
                    excludeSaleItems: false,
                    stackable: offerObj.stackable,
                    isActive: offerObj.isActive,
                    redemptionsCount: 0,
                    customerRedemptionsCount: 0,
                };
            }
        }
    }

    // 3. Check customer order history for first-order discount validation
    if (input.customer?.id || input.customer?.email) {
        previousOrderCount = await db.order.count({
            where: {
                OR: [
                    ...(input.customer.id ? [{ userId: input.customer.id }] : []),
                    ...(input.customer.email ? [{ email: input.customer.email }] : []),
                ],
                paymentStatus: { in: ["PAID", "AUTHORIZED", "PARTIALLY_REFUNDED"] },
            },
        });
    }

    // 4. Fetch active automatic offers
    const rawOffers = await db.offer.findMany({
        where: {
            isActive: true,
            autoApply: true,
            validFrom: { lte: now },
            validUntil: { gte: now },
        },
        orderBy: { priority: "desc" },
    });

    const autoOffers: OfferModelLike[] = rawOffers.map((o) => ({
        id: o.id,
        title: o.title,
        slug: o.slug,
        discountType: o.discountType as "PERCENTAGE" | "FIXED",
        discountValue: o.discountValue,
        validFrom: o.validFrom,
        validUntil: o.validUntil,
        productIds: o.productIds,
        collectionIds: o.collectionIds,
        isActive: o.isActive,
        autoApply: (o as any).autoApply ?? false,
        stackable: (o as any).stackable ?? false,
        priority: (o as any).priority ?? 0,
        minSubtotal: (o as any).minSubtotal ?? null,
    }));

    // 5. Fetch Shipping Rates for destinationCountry
    const rawZones = await db.shippingZone.findMany({
        where: { isActive: true },
        include: {
            rates: {
                orderBy: { sortOrder: "asc" },
            },
        },
    });

    const matchedZone = rawZones.find((zone) => {
        if (!zone.countries) return false;
        try {
            const list = Array.isArray(zone.countries)
                ? (zone.countries as string[])
                : JSON.parse(String(zone.countries));
            return list.map((c: string) => c.toUpperCase()).includes(destCountry);
        } catch {
            return false;
        }
    });

    const shippingRates: ShippingRateModelLike[] = matchedZone
        ? matchedZone.rates.map((r: any) => ({
            id: r.id,
            zoneId: r.zoneId,
            name: r.name,
            type: r.type as "FLAT" | "WEIGHT_BASED" | "VALUE_BASED" | "QUOTE",
            minValue: r.minValue,
            maxValue: r.maxValue,
            price: 0,
            currency: r.currency || "INR",
            freeOver: null,
            etaMinDays: r.etaMinDays,
            etaMaxDays: r.etaMaxDays,
            insuranceText: r.insuranceText || "Optional transit insurance available prior to dispatch upon request",
            description: r.description,
            requiresQuote: false,
            sortOrder: r.sortOrder,
        }))
        : [];

    // 6. Fetch Tax Rules
    const rawTaxRules = await db.taxRule.findMany({
        where: {
            isActive: true,
            region: { in: [destCountry, "ALL"] },
        },
    });

    const taxRules: TaxRuleModelLike[] = rawTaxRules.map((t: any) => ({
        id: t.id,
        region: t.region,
        name: t.name,
        rate: t.rate,
        appliesTo: t.appliesTo,
        inclusive: t.inclusive,
        isActive: t.isActive,
    }));

    // Delegate to pure engine
    return calculatePricingPure(input, {
        coupon: dbCoupon,
        autoOffers,
        shippingRates,
        taxRules,
        previousOrderCount,
        now,
        fxRates: liveFxRates,
    });
}

// ============================================================================
// TRANSACTIONAL COUPON REDEMPTION HELPERS
// ============================================================================

/**
 * Atomically records a coupon redemption inside a Prisma transaction.
 * Strictly verifies usage limits to prevent race conditions on the final redemption.
 */
export async function recordCouponRedemption(
    tx: Prisma.TransactionClient,
    params: {
        couponId: string;
        orderId: string;
        userId?: string | null;
        email?: string | null;
        amount: Prisma.Decimal | number | string;
    }
) {
    const coupon = await tx.coupon.findUnique({
        where: { id: params.couponId },
        select: {
            id: true,
            code: true,
            usageLimit: true,
            perCustomerLimit: true,
            isActive: true,
            _count: {
                select: { redemptions: true },
            },
        },
    });

    if (!coupon || !coupon.isActive) {
        throw new Error("Coupon is no longer available.");
    }

    if (coupon.usageLimit !== null && coupon._count.redemptions >= coupon.usageLimit) {
        throw new Error("This coupon was just used up by another order. Please remove it to proceed.");
    }

    if (coupon.perCustomerLimit !== null && (params.userId || params.email)) {
        const customerCount = await (tx as any).couponRedemption.count({
            where: {
                couponId: coupon.id,
                OR: [
                    ...(params.userId ? [{ userId: params.userId }] : []),
                    ...(params.email ? [{ email: params.email }] : []),
                ],
            },
        });

        if (customerCount >= coupon.perCustomerLimit) {
            throw new Error("You have already reached the maximum usage limit for this coupon.");
        }
    }

    return (tx as any).couponRedemption.create({
        data: {
            couponId: params.couponId,
            orderId: params.orderId,
            userId: params.userId || null,
            email: params.email || null,
            amount: new Prisma.Decimal(params.amount),
        },
    });
}

/**
 * Atomically releases/deletes coupon redemptions for a cancelled or expired order.
 */
export async function releaseCouponRedemption(
    tx: Prisma.TransactionClient,
    orderId: string
) {
    return (tx as any).couponRedemption.deleteMany({
        where: { orderId },
    });
}

// ============================================================================
// FORMATTING HELPERS
// ============================================================================

function createZeroResult(currency: string, fxRate: number): PricingEngineResult {
    const decimals = getCurrencyDecimalPlaces(currency);
    const zeroDec = new Prisma.Decimal(0);
    const zeroFmt = formatCurrencyString(0, currency, decimals);

    return {
        currency,
        baseCurrency: BASE_STORE_CURRENCY,
        fxRate,
        lines: [],
        subtotal: zeroDec,
        discountTotal: zeroDec,
        autoOffers: [],
        coupon: null,
        shipping: {
            rateId: null,
            name: "Standard Delivery",
            price: zeroDec,
            priceBase: zeroDec,
            isFree: true,
            freeReason: null,
            etaMinDays: null,
            etaMaxDays: null,
            insuranceText: "Complimentary door-to-door transit insurance",
            requiresQuote: false,
            description: null,
        },
        tax: {
            ruleId: null,
            name: "Tax",
            rate: 0,
            amount: zeroDec,
            amountBase: zeroDec,
            inclusive: false,
            lines: [],
            isExportLut: false,
            caConfirmed: false,
        },
        total: zeroDec,
        minorUnits: {
            currency,
            subtotal: 0,
            discountTotal: 0,
            shipping: 0,
            tax: 0,
            total: 0,
        },
        breakdown: {
            subtotalFormatted: zeroFmt,
            discountTotalFormatted: zeroFmt,
            shippingFormatted: "Free",
            taxFormatted: zeroFmt,
            totalFormatted: zeroFmt,
            taxLines: [],
            dutiesNotice: getDestinationIncotermAdvisory("IN").dutiesNotice,
        },
    };
}

function formatCurrencyString(amount: number, currency: string, decimals: number): string {
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        }).format(amount);
    } catch {
        return `${amount.toFixed(decimals)} ${currency}`;
    }
}
