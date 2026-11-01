import {
  DEFAULT_MILESTONE_MIN_ORDER_USD,
  DEFAULT_MILESTONE_MAX_ORDER_USD,
  DEFAULT_ELIGIBLE_COUNTRIES,
} from "./constants";
import { resolveCountryCode } from "@/lib/incoterms";
import { DEFAULT_FALLBACK_RATES } from "@/lib/checkout/pricing-engine";

export interface LineItemForEligibility {
  productId?: string;
  variantId?: string | null;
  productName?: string;
  name?: string;
  productSlug?: string | null;
  slug?: string | null;
  size?: string | null;
  isCustomSize?: boolean;
  categorySlug?: string | null;
  unitPrice?: number;
  price?: number;
  quantity?: number;
}

export interface MilestoneEligibilityParams {
  isLoggedIn?: boolean;
  userId?: string | null;
  isTradeCustomer?: boolean;
  destinationCountry: string;
  totalAmount: number; // in order currency
  currency: string;
  lines?: LineItemForEligibility[];
  cartItems?: LineItemForEligibility[];
  settings?: {
    milestonePlanEnabled?: boolean;
    milestoneMinOrderUsd?: number | null;
    milestoneMaxOrderUsd?: number | null;
    milestoneEligibleCountries?: string[] | null;
  } | null;
}

export interface MilestoneEligibilityResult {
  eligible: boolean;
  reasons: string[];
  ineligibleReason?: string;
  reason?: string;
}

/**
 * Checks whether an order is eligible for standard 3-stage milestone payment plan.
 * Server-authoritative (never trust client flags).
 */
export function checkMilestoneEligibility(
  params: MilestoneEligibilityParams
): MilestoneEligibilityResult {
  const reasons: string[] = [];
  const loggedIn = params.isLoggedIn !== undefined ? params.isLoggedIn : Boolean(params.userId);

  // 1. Settings enabled check
  if (params.settings?.milestonePlanEnabled === false) {
    reasons.push("Milestone payment plan is currently disabled by store settings.");
  }

  // 2. User Authentication check
  if (!loggedIn) {
    reasons.push("A registered customer account is required to use the staged payment plan.");
  }

  // 3. Trade portal exclusion
  if (params.isTradeCustomer) {
    reasons.push("Trade orders use B2B proforma invoicing and are not eligible for retail milestone plans.");
  }

  // 4. Destination Country check
  const countryCode = resolveCountryCode(params.destinationCountry);
  const eligibleCountries = (params.settings?.milestoneEligibleCountries as string[]) || DEFAULT_ELIGIBLE_COUNTRIES;
  if (!eligibleCountries.includes(countryCode)) {
    reasons.push(`Staged payments are not yet available for delivery to ${countryCode}.`);
  }

  // 5. Line items: Standard catalog sizes only (No custom rugs, room preview, swatches, or samples)
  const items = params.lines || params.cartItems || [];
  if (!items || items.length === 0) {
    reasons.push("Cart is empty.");
  } else {
    for (const line of items) {
      const name = (line.productName || line.name || "").toLowerCase();
      const slug = (line.productSlug || line.slug || "").toLowerCase();
      const size = (line.size || "").toLowerCase();
      const cat = (line.categorySlug || "").toLowerCase();

      const isCustomKeyword =
        line.isCustomSize === true ||
        size.includes("custom") ||
        size.includes("bespoke") ||
        name.includes("custom") ||
        slug.includes("custom-rug") ||
        slug.includes("customize");

      if (isCustomKeyword) {
        reasons.push(
          `Item "${line.productName || line.name || "Custom Item"}" has custom specifications. Staged payments are available exclusively for catalog-standard sizes only.`
        );
      }

      const isExcludedItem =
        cat.includes("swatch") ||
        cat.includes("sample") ||
        cat.includes("preview") ||
        slug.includes("room-preview") ||
        slug.includes("swatch") ||
        slug.includes("sample") ||
        slug.includes("gift") ||
        name.includes("swatch") ||
        name.includes("sample") ||
        name.includes("preview");

      if (isExcludedItem) {
        reasons.push(
          `Item "${line.productName || line.name || "Sample/Service"}" is an atelier service/swatch and cannot be purchased on an installment plan. Swatches and services are excluded.`
        );
      }
    }
  }

  // 6. Order Value Threshold Check (USD normalized)
  const currency = (params.currency || "USD").toUpperCase();
  const totalUsd = currency === "USD"
    ? params.totalAmount
    : params.totalAmount * (DEFAULT_FALLBACK_RATES["USD"] || 0.012) / (DEFAULT_FALLBACK_RATES[currency] || 1.0);

  const minUsd = params.settings?.milestoneMinOrderUsd ?? DEFAULT_MILESTONE_MIN_ORDER_USD;
  const maxUsd = params.settings?.milestoneMaxOrderUsd ?? DEFAULT_MILESTONE_MAX_ORDER_USD;

  if (totalUsd < minUsd) {
    reasons.push(`Minimum order value for staged payments is $${minUsd} USD.`);
  }

  if (totalUsd > maxUsd) {
    reasons.push(`Order total exceeds the maximum threshold limit ($${maxUsd} USD) for staged payments.`);
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    ineligibleReason: reasons[0],
    reason: reasons[0],
  };
}
