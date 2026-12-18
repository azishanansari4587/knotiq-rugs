"use server";

import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import { calculatePricing, PricingEngineLineItem } from "@/lib/checkout/pricing-engine";
import { getAvailableShippingRates, AvailableShippingRateOption } from "@/actions/checkout";
import { resolveCountryCode, getDestinationIncotermAdvisory } from "@/lib/incoterms";
import { cookies } from "next/headers";
import {
  createCartPricingSnapshot,
  computeCartFingerprint,
  setSnapshotCookie,
  verifyAndLoadSnapshot,
  getSnapshotCookie,
  CartPricingSnapshot,
} from "@/lib/checkout/cart-snapshot";

export interface CartPricingItemInput {
  id?: string;
  productId: string;
  variantId?: string | null;
  unitPriceBase?: number;
  quantity: number;
}

export interface CartPricingInput {
  lines?: CartPricingItemInput[];
  currency?: string;
  destinationCountry?: string;
  destinationState?: string;
  couponCode?: string | null;
  shippingRateId?: string | null;
}

export interface NormalizedPricingLine {
  id: string;
  productId: string;
  variantId?: string | null;
  title: string;
  slug?: string;
  image?: string | null;
  size?: string | null;
  color?: string | null;
  quantity: number;
  unitPrice: number;       // in presentment currency
  unitPriceBase: number;   // in base INR
  lineTotal: number;       // in presentment currency
  originalLineTotal?: number; // before auto-offer discount (for strike-through)
  offerLineTotal?: number;    // after auto-offer discount, before coupon
  stock?: number;
  isMadeToOrder?: boolean;
}

export interface NormalizedPricingResponse {
  success: boolean;
  currency: string;
  baseCurrency: string;
  fxRate: number;
  lines: NormalizedPricingLine[];
  subtotal: number;
  discountTotal: number;
  autoOffers: Array<{
    id: string;
    title: string;
    discountType: string;
    discountValue: number;
    amount: number;
  }>;
  coupon: {
    code: string;
    isValid: boolean;
    couponId?: string;
    type?: string;
    discountAmount: number;
    savingsFormatted: string;
    freeShipping: boolean;
    rejectionReason?: string;
  } | null;
  shipping: {
    rateId: string;
    name: string;
    price: number;
    isFree: boolean;
    freeOver: number | null;
    etaMinDays: number | null;
    etaMaxDays: number | null;
    insuranceText: string;
    requiresQuote: boolean;
    description?: string | null;
  };
  availableShippingRates: AvailableShippingRateOption[];
  taxLines: Array<{
    name: string;
    rateFormatted: string;
    amount: number;
    inclusive: boolean;
    note?: string;
  }>;
  taxTotal: number;
  dutiesNotice: string;
  total: number;
  estimated: boolean;
  snapshotId?: string;
  snapshotToken?: string;
  issues: Array<{
    type: "OUT_OF_STOCK" | "LOW_STOCK" | "PRICE_CHANGED" | "MIN_ORDER_UNMET";
    message: string;
    productId?: string;
  }>;
  error?: string;
}

export async function getCartPricing(input: CartPricingInput): Promise<NormalizedPricingResponse> {
  try {
    const session = await getCurrentSession();
    const cookieStore = await cookies();

    // 1. Resolve Currency: Input > Cookie > Fallback INR
    const cookieCurrency = cookieStore.get("user-currency")?.value?.toUpperCase();
    const activeCurrency = (input.currency || cookieCurrency || "INR").toUpperCase();

    // 2. Resolve Country: Input > Cookie > Default IN (with estimated flag)
    const cookieCountry = cookieStore.get("user-country")?.value;
    const rawCountry = input.destinationCountry || cookieCountry || "IN";
    const destCountryIso = resolveCountryCode(rawCountry);
    const isEstimated = !input.destinationCountry && !cookieCountry;

    // 3. Resolve Coupon: Input > Cookie > null
    const cookieCoupon = cookieStore.get("user-coupon")?.value;
    const rawCoupon = input.couponCode !== undefined ? input.couponCode : (cookieCoupon || null);
    const activeCouponCode = rawCoupon ? String(rawCoupon).trim().toUpperCase() : null;

    // 4. Resolve Shipping Rate Choice: Input > Cookie > null
    const cookieShippingRate = cookieStore.get("user-shipping-rate")?.value;
    const activeShippingRateId = input.shippingRateId || cookieShippingRate || null;

    // 5. Gather Line Items from DB or Guest Lines
    const issues: NormalizedPricingResponse["issues"] = [];
    let rawItems: Array<{
      id: string;
      productId: string;
      variantId?: string | null;
      title: string;
      slug: string;
      image?: string | null;
      size?: string | null;
      color?: string | null;
      quantity: number;
      unitPriceBase: number;
      stock: number;
      isMadeToOrder: boolean;
      collectionId?: string | null;
      categoryId?: string | null;
    }> = [];

    if (input.lines !== undefined && input.lines.length === 0) {
      return {
        success: true,
        currency: activeCurrency,
        baseCurrency: "INR",
        fxRate: 1,
        lines: [],
        subtotal: 0,
        discountTotal: 0,
        autoOffers: [],
        coupon: null,
        shipping: {
          rateId: "default",
          name: "Standard Delivery",
          price: 0,
          isFree: true,
          freeOver: null,
          etaMinDays: null,
          etaMaxDays: null,
          insuranceText: "Optional transit insurance available prior to dispatch upon request",
          requiresQuote: false,
          description: "Delivered under DAP incoterms",
        },
        availableShippingRates: [],
        taxLines: [],
        taxTotal: 0,
        dutiesNotice: getDestinationIncotermAdvisory(destCountryIso).dutiesNotice,
        total: 0,
        estimated: isEstimated,
        issues: [],
      };
    }

    if (input.lines && input.lines.length > 0) {
      // Validate lines against authoritative DB products & variants
      const productIds = Array.from(new Set(input.lines.map((l) => l.productId)));
      const dbProducts = await db.product.findMany({
        where: { id: { in: productIds } },
        include: {
          variants: true,
          images: { take: 1 },
        },
      });

      for (const line of input.lines) {
        const prod = dbProducts.find((p) => p.id === line.productId);
        if (!prod) {
          if (line.unitPriceBase !== undefined && !isNaN(Number(line.unitPriceBase)) && Number(line.unitPriceBase) > 0) {
            rawItems.push({
              id: line.id || `${line.productId}-${line.variantId || "base"}`,
              productId: line.productId,
              variantId: line.variantId || null,
              title: "Handcrafted Atelier Rug",
              slug: "",
              image: null,
              size: "Standard",
              color: "Studio Original",
              quantity: Math.max(1, line.quantity),
              unitPriceBase: Number(line.unitPriceBase),
              stock: 10,
              isMadeToOrder: false,
              collectionId: null,
              categoryId: null,
            });
          }
          continue;
        }

        const variant = line.variantId
          ? prod.variants.find((v) => v.id === line.variantId)
          : null;

        const rawPrice = variant
          ? variant.price
          : (line.unitPriceBase !== undefined && !isNaN(Number(line.unitPriceBase)) && Number(line.unitPriceBase) > 0
              ? line.unitPriceBase
              : prod.basePrice);
        const numPrice = Number(rawPrice);
        if (isNaN(numPrice) || numPrice <= 0) continue;

        const availableStock = variant ? (variant.stock ?? 10) : 10;
        const fulfillment = variant?.fulfillmentType || prod.fulfillmentType || "Ready to ship";
        const isMto = fulfillment.toLowerCase().includes("made to order") || fulfillment.toLowerCase().includes("bespoke");

        if (!isMto && availableStock === 0) {
          issues.push({
            type: "OUT_OF_STOCK",
            message: `${prod.name} is currently out of stock.`,
            productId: prod.id,
          });
        } else if (!isMto && availableStock < line.quantity) {
          issues.push({
            type: "LOW_STOCK",
            message: `Only ${availableStock} unit(s) of ${prod.name} are available.`,
            productId: prod.id,
          });
        }

        rawItems.push({
          id: line.id || `${prod.id}-${variant?.id || "base"}`,
          productId: prod.id,
          variantId: variant?.id || line.variantId || null,
          title: prod.name,
          slug: prod.slug,
          image: prod.images[0]?.url || null,
          size: variant?.size || "Standard",
          color: variant?.color || "Original",
          quantity: Math.max(1, line.quantity),
          unitPriceBase: numPrice,
          stock: availableStock,
          isMadeToOrder: isMto,
          collectionId: prod.collectionId,
          categoryId: prod.categoryId,
        });
      }
    } else if (session?.userId) {
      // Logged-in user DB cart
      const dbCart = await db.cart.findUnique({
        where: { userId: session.userId },
        include: {
          items: {
            include: {
              product: {
                include: { images: { take: 1 } },
              },
              variant: true,
            },
          },
        },
      });

      if (dbCart?.items && dbCart.items.length > 0) {
        for (const it of dbCart.items) {
          const rawPrice = it.variant ? it.variant.price : it.product.basePrice;
          const numPrice = Number(rawPrice);
          if (isNaN(numPrice) || numPrice <= 0) continue;

          const availableStock = it.variant ? (it.variant.stock ?? 10) : 10;
          const fulfillment = it.variant?.fulfillmentType || it.product.fulfillmentType || "Ready to ship";
          const isMto = fulfillment.toLowerCase().includes("made to order") || fulfillment.toLowerCase().includes("bespoke");

          rawItems.push({
            id: it.id,
            productId: it.product.id,
            variantId: it.variant?.id || null,
            title: it.product.name,
            slug: it.product.slug,
            image: it.product.images[0]?.url || null,
            size: it.variant?.size || "Standard",
            color: it.variant?.color || "Original",
            quantity: Math.max(1, it.quantity),
            unitPriceBase: numPrice,
            stock: availableStock,
            isMadeToOrder: isMto,
            collectionId: it.product.collectionId,
            categoryId: it.product.categoryId,
          });
        }
      }
    }

    // 6. Build PricingEngineLineItem inputs
    const pricingEngineLines: PricingEngineLineItem[] = rawItems.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      title: item.title,
      collectionId: item.collectionId,
      categoryId: item.categoryId,
      quantity: item.quantity,
      unitPrice: item.unitPriceBase,
    }));

    if (pricingEngineLines.length === 0) {
      return {
        success: true,
        currency: activeCurrency,
        baseCurrency: "INR",
        fxRate: 1,
        lines: [],
        subtotal: 0,
        discountTotal: 0,
        autoOffers: [],
        coupon: null,
        shipping: {
          rateId: "default",
          name: "Standard Delivery",
          price: 0,
          isFree: true,
          freeOver: null,
          etaMinDays: null,
          etaMaxDays: null,
          insuranceText: "Optional transit insurance available prior to dispatch upon request",
          requiresQuote: false,
          description: "Delivered under DAP incoterms",
        },
        availableShippingRates: [],
        taxLines: [],
        taxTotal: 0,
        dutiesNotice: getDestinationIncotermAdvisory(destCountryIso).dutiesNotice,
        total: 0,
        estimated: isEstimated,
        issues,
      };
    }

    // 7. Execute Single Source of Truth Pricing Engine
    const pricing = await calculatePricing({
      lines: pricingEngineLines,
      destinationCountry: destCountryIso,
      destinationState: input.destinationState,
      currency: activeCurrency,
      couponCode: activeCouponCode,
      shippingRateId: activeShippingRateId,
      customer: session?.userId ? { id: session.userId } : undefined,
    });

    // 8. Fetch Shipping Zone Rates
    const shippingRatesRes = await getAvailableShippingRates(
      destCountryIso,
      pricing.subtotal.toNumber()
    );

    // 9. Format Normalized Lines (presentment prices precomputed by engine)
    const normalizedLines: NormalizedPricingLine[] = rawItems.map((raw) => {
      const calcLine = pricing.lines.find(
        (l) => l.lineId === raw.id || (raw.variantId ? (l.productId === raw.productId && l.variantId === raw.variantId) : l.productId === raw.productId)
      );
      const unitPricePresentment = calcLine
        ? calcLine.unitPrice.toNumber()
        : Math.round(raw.unitPriceBase * pricing.fxRate * 100) / 100;
      const lineTotalPresentment = calcLine
        ? calcLine.lineTotal.toNumber()
        : Math.round(unitPricePresentment * raw.quantity * 100) / 100;

      return {
        id: raw.id,
        productId: raw.productId,
        variantId: raw.variantId,
        title: raw.title,
        slug: raw.slug,
        image: raw.image,
        size: raw.size,
        color: raw.color,
        quantity: raw.quantity,
        unitPrice: unitPricePresentment,
        unitPriceBase: raw.unitPriceBase,
        lineTotal: lineTotalPresentment,
        originalLineTotal: calcLine ? calcLine.lineSubtotal.toNumber() : lineTotalPresentment,
        offerLineTotal: calcLine
          ? calcLine.lineSubtotal.sub(calcLine.lineOfferDiscount).toNumber()
          : lineTotalPresentment,
        stock: raw.stock,
        isMadeToOrder: raw.isMadeToOrder,
      };
    });

    
    // Generate authoritative Cart Pricing Snapshot
    const cartFingerprint = computeCartFingerprint(
      rawItems.map((r) => ({
        productId: r.productId,
        variantId: r.variantId,
        quantity: r.quantity,
        unitPriceBase: r.unitPriceBase,
      }))
    );

    const { snapshot, signedToken } = createCartPricingSnapshot({
      cartFingerprint,
      currency: pricing.currency,
      baseCurrency: pricing.baseCurrency || "INR",
      fxRate: pricing.fxRate,
      fxFetchedAt: Date.now(),
      destinationCountry: destCountryIso,
      destinationState: input.destinationState,
      lines: normalizedLines,
      subtotal: pricing.subtotal.toNumber(),
      autoOffers: pricing.autoOffers.map((o) => ({
        id: o.id,
        title: o.title,
        discountType: o.discountType,
        discountValue: o.discountValue,
        amount: o.amount.toNumber(),
      })),
      coupon: pricing.coupon?.isValid
        ? {
            code: pricing.coupon.code,
            couponId: pricing.coupon.couponId,
            type: pricing.coupon.type,
            discountAmount: pricing.discountTotal.toNumber(),
            savingsFormatted: pricing.breakdown.discountTotalFormatted,
            freeShipping: pricing.coupon.freeShipping,
          }
        : null,
      discountTotal: pricing.discountTotal.toNumber(),
      shipping: {
        rateId: pricing.shipping.rateId || "default",
        name: pricing.shipping.name,
        price: 0,
        isFree: true,
        freeOver: null,
        etaMinDays: pricing.shipping.etaMinDays || (destCountryIso === "IN" ? 3 : 4),
        etaMaxDays: pricing.shipping.etaMaxDays || (destCountryIso === "IN" ? 7 : 8),
        insuranceText: "Optional transit insurance available prior to dispatch upon request",
        requiresQuote: false,
        description: pricing.shipping.description || (destCountryIso === "IN" ? "Insured domestic express surface/air courier" : "Delivered under DAP incoterms"),
      },
      taxLines: pricing.breakdown.taxLines.map((tl) => ({
        name: tl.name,
        rateFormatted: tl.rateFormatted,
        amount: tl.amount,
        inclusive: tl.inclusive,
        note: tl.note,
      })),
      taxTotal: pricing.tax.amount.toNumber(),
      dutiesNotice: pricing.breakdown.dutiesNotice || getDestinationIncotermAdvisory(destCountryIso).dutiesNotice,
      total: pricing.total.toNumber(),
    });

    try {
      await setSnapshotCookie(signedToken);
    } catch {
      // In SSR context cookies() might be readonly
    }

    return {
      success: true,
      currency: pricing.currency,
      baseCurrency: pricing.baseCurrency || "INR",
      fxRate: pricing.fxRate,
      lines: normalizedLines,
      subtotal: pricing.subtotal.toNumber(),
      discountTotal: pricing.discountTotal.toNumber(),
      autoOffers: pricing.autoOffers.map((o) => ({
        id: o.id,
        title: o.title,
        discountType: o.discountType,
        discountValue: o.discountValue,
        amount: o.amount.toNumber(),
      })),
      coupon: pricing.coupon?.isValid
        ? {
            code: pricing.coupon.code,
            isValid: true,
            couponId: pricing.coupon.couponId,
            type: pricing.coupon.type,
            discountAmount: pricing.discountTotal.toNumber(),
            savingsFormatted: pricing.breakdown.discountTotalFormatted,
            freeShipping: pricing.coupon.freeShipping,
          }
        : pricing.coupon
        ? {
            code: pricing.coupon.code,
            isValid: false,
            discountAmount: 0,
            savingsFormatted: "",
            freeShipping: false,
            rejectionReason: pricing.coupon.rejectionReason,
          }
        : null,
      shipping: {
        rateId: pricing.shipping.rateId || "default",
        name: pricing.shipping.name,
        price: 0,
        isFree: true,
        freeOver: null,
        etaMinDays: pricing.shipping.etaMinDays || (destCountryIso === "IN" ? 3 : 4),
        etaMaxDays: pricing.shipping.etaMaxDays || (destCountryIso === "IN" ? 7 : 8),
        insuranceText: "Optional transit insurance available prior to dispatch upon request",
        requiresQuote: false,
        description: pricing.shipping.description || (destCountryIso === "IN" ? "Insured domestic express surface/air courier" : "Delivered under DAP incoterms"),
      },
      availableShippingRates: shippingRatesRes.rates,
      taxLines: pricing.breakdown.taxLines.map((tl) => ({
        name: tl.name,
        rateFormatted: tl.rateFormatted,
        amount: tl.amount,
        inclusive: tl.inclusive,
        note: tl.note,
      })),
      taxTotal: pricing.tax.amount.toNumber(),
      dutiesNotice: pricing.breakdown.dutiesNotice || getDestinationIncotermAdvisory(destCountryIso).dutiesNotice,
      total: pricing.total.toNumber(),
      estimated: isEstimated,
      snapshotId: snapshot.snapshotId,
      snapshotToken: signedToken,
      issues,
    };
  } catch (error: any) {
    console.error("getCartPricing error:", error);
    return {
      success: false,
      currency: input.currency || "INR",
      baseCurrency: "INR",
      fxRate: 1,
      lines: [],
      subtotal: 0,
      discountTotal: 0,
      autoOffers: [],
      coupon: null,
      shipping: {
        rateId: "error",
        name: "Standard Delivery",
        price: 0,
        isFree: false,
        freeOver: null,
        etaMinDays: null,
        etaMaxDays: null,
        insuranceText: "Optional transit insurance available prior to dispatch upon request",
        requiresQuote: false,
      },
      availableShippingRates: [],
      taxLines: [],
      taxTotal: 0,
      dutiesNotice: getDestinationIncotermAdvisory("IN").dutiesNotice,
      total: 0,
      estimated: true,
      issues: [],
      error: error.message || "Failed to calculate pricing",
    };
  }
}


/**
 * Validates and retrieves current active cart snapshot.
 */
export async function getVerifiedSnapshot(tokenOrId?: string) {
  const token = tokenOrId || (await getSnapshotCookie());
  if (!token) return { valid: false, reason: "NOT_FOUND" as const };
  return verifyAndLoadSnapshot(token);
}
