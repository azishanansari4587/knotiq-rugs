import { ReferralCodeRules } from "./types";
import { DEFAULT_REFERRAL_RULES } from "./constants";

export interface LineItemForEligibility {
  productId?: string;
  variantId?: string | null;
  name?: string;
  price: number;
  quantity: number;
  isCustom?: boolean;
  fulfillmentType?: string | null;
}

export interface EligibilityContext {
  lines: LineItemForEligibility[];
  subtotal: number;
  currency: string;
  buyer?: {
    id?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
  referrer: {
    id: string;
    email: string;
    phone: string;
    userId?: string | null;
  };
  codeInfo: {
    code: string;
    isActive: boolean;
    startsAt: Date;
    endsAt?: Date | null;
    usageCount: number;
    totalUsageLimit?: number | null;
    rules?: ReferralCodeRules | null;
  };
  existingRedemptionsCount?: number;
  existingOrderCount?: number;
}

export interface EligibilityResult {
  isEligible: boolean;
  rejectionReason?: string;
  eligibleSubtotal: number;
  excludedSubtotal: number;
  flags: {
    isSelfReferral: boolean;
    isCustomExcluded: boolean;
    isCurrencyAllowed: boolean;
    isSubtotalMet: boolean;
    isFirstOrderOnly: boolean;
  };
}

/**
 * Normalizes phone numbers by removing spaces, dashes, parentheses to compare for self-referral.
 */
function cleanPhone(phone?: string | null): string {
  if (!phone) return "";
  return phone.replace(/[^0-9]/g, "");
}

/**
 * Evaluates whether a cart and customer are eligible to redeem a given referral code.
 */
export function evaluateReferralEligibility(ctx: EligibilityContext): EligibilityResult {
  const { lines, subtotal, currency, buyer, referrer, codeInfo, existingRedemptionsCount = 0, existingOrderCount = 0 } = ctx;
  const rules = { ...DEFAULT_REFERRAL_RULES, ...(codeInfo.rules || {}) };

  const flags = {
    isSelfReferral: false,
    isCustomExcluded: false,
    isCurrencyAllowed: true,
    isSubtotalMet: true,
    isFirstOrderOnly: false,
  };

  // 1. Check code active status & date range
  if (!codeInfo.isActive) {
    return {
      isEligible: false,
      rejectionReason: `Referral code '${codeInfo.code}' is no longer active.`,
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  const now = new Date();
  if (codeInfo.startsAt && now < new Date(codeInfo.startsAt)) {
    return {
      isEligible: false,
      rejectionReason: `Referral code '${codeInfo.code}' is not valid yet.`,
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  if (codeInfo.endsAt && now > new Date(codeInfo.endsAt)) {
    return {
      isEligible: false,
      rejectionReason: `Referral code '${codeInfo.code}' has expired.`,
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  // 2. Check total usage limit
  if (codeInfo.totalUsageLimit && codeInfo.usageCount >= codeInfo.totalUsageLimit) {
    return {
      isEligible: false,
      rejectionReason: `Referral code '${codeInfo.code}' has reached its maximum global usage limit.`,
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  // 3. Fraud / Abuse: Self-referral prevention
  if (buyer) {
    const isSameUserId = Boolean(buyer.id && referrer.userId && buyer.id === referrer.userId);
    const isSameEmail = Boolean(
      buyer.email &&
      referrer.email &&
      buyer.email.trim().toLowerCase() === referrer.email.trim().toLowerCase()
    );
    const isSamePhone = Boolean(
      buyer.phone &&
      referrer.phone &&
      cleanPhone(buyer.phone) === cleanPhone(referrer.phone)
    );

    if (isSameUserId || isSameEmail || isSamePhone) {
      flags.isSelfReferral = true;
      return {
        isEligible: false,
        rejectionReason: "You cannot use your own referral promo code.",
        eligibleSubtotal: 0,
        excludedSubtotal: subtotal,
        flags,
      };
    }
  }

  // 4. Per-buyer usage limit
  if (rules.perBuyerUsageLimit && existingRedemptionsCount >= rules.perBuyerUsageLimit) {
    return {
      isEligible: false,
      rejectionReason: `You have already used this referral code the maximum allowed times (${rules.perBuyerUsageLimit}).`,
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  // 5. First order only check
  if (rules.firstOrderOnly && existingOrderCount > 0) {
    flags.isFirstOrderOnly = true;
    return {
      isEligible: false,
      rejectionReason: "This referral code is valid for first-time orders only.",
      eligibleSubtotal: 0,
      excludedSubtotal: subtotal,
      flags,
    };
  }

  // 6. Currency allowance check
  if (rules.allowedCurrencies && rules.allowedCurrencies.length > 0) {
    const upperCurr = (currency || "INR").toUpperCase();
    if (!rules.allowedCurrencies.map((c) => c.toUpperCase()).includes(upperCurr)) {
      flags.isCurrencyAllowed = false;
      return {
        isEligible: false,
        rejectionReason: `Referral code '${codeInfo.code}' is not available in ${upperCurr}.`,
        eligibleSubtotal: 0,
        excludedSubtotal: subtotal,
        flags,
      };
    }
  }

  // 7. Line item filtering: separate custom rugs from eligible standard in-stock rugs
  let eligibleSubtotal = 0;
  let excludedSubtotal = 0;

  for (const line of lines) {
    const lineTotal = line.price * line.quantity;
    const isCustom =
      line.isCustom === true ||
      (line.name && line.name.toLowerCase().includes("bespoke")) ||
      (line.fulfillmentType && line.fulfillmentType.toLowerCase().includes("custom"));

    if (rules.excludeCustomRugs && isCustom) {
      flags.isCustomExcluded = true;
      excludedSubtotal += lineTotal;
    } else {
      eligibleSubtotal += lineTotal;
    }
  }

  if (eligibleSubtotal <= 0) {
    return {
      isEligible: false,
      rejectionReason: "This referral code cannot be applied to custom or bespoke rugs in your bag.",
      eligibleSubtotal: 0,
      excludedSubtotal,
      flags,
    };
  }

  // 8. Minimum subtotal check (evaluated against eligible merchandise subtotal)
  if (rules.minSubtotal && eligibleSubtotal < rules.minSubtotal) {
    flags.isSubtotalMet = false;
    return {
      isEligible: false,
      rejectionReason: `Minimum order amount of ${rules.minSubtotal} required to use code '${codeInfo.code}'.`,
      eligibleSubtotal,
      excludedSubtotal,
      flags,
    };
  }

  return {
    isEligible: true,
    eligibleSubtotal,
    excludedSubtotal,
    flags,
  };
}

