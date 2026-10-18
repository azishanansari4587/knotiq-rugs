/**
 * Centralized Pricing Utilities for Knotiq Rugs
 * 
 * Rules:
 * - If a product or variant has no price (null, undefined, 0, NaN, or isPriceVisible=false),
 *   it must be treated as "Price on Request" / Quote Required.
 * - Add to Cart is strictly disallowed for price-less items.
 * - Single source of truth driving product pages, cards, quick view, wishlist, and cart.
 */

import { siteConfig } from "@/lib/siteConfig";

export interface PriceableItem {
  basePrice?: unknown;
  price?: unknown;
  effectivePrice?: unknown;
  variants?: Array<{ price?: unknown }>;
}

/**
 * Checks if a product, variant, or raw amount has an authentic, purchasable price.
 * 
 * @param itemOrAmount - Number, string, or object containing basePrice/price/effectivePrice
 * @param isPriceVisible - Optional global or contextual visibility toggle (defaults to true)
 * @returns true ONLY if the price is a positive finite number (> 0) AND visible
 */
export function hasPrice(itemOrAmount: unknown, isPriceVisible: boolean = true): boolean {
  if (!isPriceVisible) {
    return false;
  }

  if (itemOrAmount === null || itemOrAmount === undefined) {
    return false;
  }

  // Direct numeric value
  if (typeof itemOrAmount === "number") {
    return !isNaN(itemOrAmount) && isFinite(itemOrAmount) && itemOrAmount > 0;
  }

  // Numeric string (e.g. "129999" or "129999.00")
  if (typeof itemOrAmount === "string") {
    const cleaned = itemOrAmount.replace(/[^0-9.-]+/g, "");
    const parsed = parseFloat(cleaned);
    return !isNaN(parsed) && isFinite(parsed) && parsed > 0;
  }

  // Object checks (Product, Variant, Prisma Decimal)
  if (typeof itemOrAmount === "object") {
    const obj = itemOrAmount as Record<string, unknown>;

    // Prisma Decimal support (.toNumber() or .toString())
    if (typeof (obj as { toNumber?: () => number }).toNumber === "function") {
      try {
        const val = (obj as { toNumber: () => number }).toNumber();
        return !isNaN(val) && isFinite(val) && val > 0;
      } catch {
        return false;
      }
    }

    // Direct price property
    if ("price" in obj && obj.price !== undefined && obj.price !== null) {
      if (hasPrice(obj.price, true)) return true;
    }

    // Effective price property (from dynamic calculation)
    if ("effectivePrice" in obj && obj.effectivePrice !== undefined && obj.effectivePrice !== null) {
      if (hasPrice(obj.effectivePrice, true)) return true;
    }

    // Base price property
    if ("basePrice" in obj && obj.basePrice !== undefined && obj.basePrice !== null) {
      if (hasPrice(obj.basePrice, true)) return true;
    }

    // Check if variants contain any positive price
    if (Array.isArray(obj.variants) && obj.variants.length > 0) {
      return obj.variants.some((v) => hasPrice(v, true));
    }
  }

  return false;
}

/**
 * Extracts a safe numeric price from any product or variant, or null if unpriced.
 */
export function getNumericPrice(itemOrAmount: unknown): number | null {
  if (itemOrAmount === null || itemOrAmount === undefined) return null;

  if (typeof itemOrAmount === "number") {
    return !isNaN(itemOrAmount) && itemOrAmount > 0 ? itemOrAmount : null;
  }

  if (typeof itemOrAmount === "string") {
    const cleaned = itemOrAmount.replace(/[^0-9.-]+/g, "");
    const parsed = parseFloat(cleaned);
    return !isNaN(parsed) && parsed > 0 ? parsed : null;
  }

  if (typeof itemOrAmount === "object") {
    const obj = itemOrAmount as Record<string, unknown>;
    if (typeof (obj as { toNumber?: () => number }).toNumber === "function") {
      try {
        const val = (obj as { toNumber: () => number }).toNumber();
        return !isNaN(val) && val > 0 ? val : null;
      } catch {
        return null;
      }
    }
    if ("price" in obj && obj.price !== undefined) {
      const p = getNumericPrice(obj.price);
      if (p !== null) return p;
    }
    if ("effectivePrice" in obj && obj.effectivePrice !== undefined) {
      const p = getNumericPrice(obj.effectivePrice);
      if (p !== null) return p;
    }
    if ("basePrice" in obj && obj.basePrice !== undefined) {
      const p = getNumericPrice(obj.basePrice);
      if (p !== null) return p;
    }
  }

  return null;
}

/**
 * Generates the official WhatsApp Quote request URL with product and size details prefilled.
 */
export function getWhatsAppQuoteUrl(params: {
  productName: string;
  sizeDescription?: string | null;
  shape?: string | null;
  color?: string | null;
}): string {
  const { productName, sizeDescription, shape, color } = params;
  const phone = siteConfig.contact.whatsappNumber || "971582549695";

  const details: string[] = [];
  if (sizeDescription) details.push(`Size: ${sizeDescription}`);
  if (shape && !sizeDescription?.toLowerCase().includes(shape.toLowerCase())) {
    details.push(`Shape: ${shape}`);
  }
  if (color) details.push(`Color: ${color}`);

  const detailsText = details.length > 0 ? ` (${details.join(", ")})` : "";
  const message = `Hello Knotiq Rugs, I would like to request a formal quote for: "${productName}"${detailsText}. Please share pricing, lead time, and shipping details.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates the customize-inquiry link with product name prefilled.
 */
export function getCustomizeInquiryUrl(params: {
  productName: string;
  sizeDescription?: string | null;
  shape?: string | null;
  color?: string | null;
}): string {
  const query = new URLSearchParams();
  query.set("product", params.productName);
  if (params.sizeDescription) query.set("size", params.sizeDescription);
  if (params.shape) query.set("shape", params.shape);
  if (params.color) query.set("color", params.color);
  return `/customize-inquiry?${query.toString()}`;
}
