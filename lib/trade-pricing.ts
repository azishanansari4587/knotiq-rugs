/**
 * Knotiq Rugs - B2B Trade Pricing, Tier Discount & Volume Break Engine
 * 
 * Centralized, authoritative pricing engine strictly evaluated server-side.
 * HARD RULE: Never trust client-supplied unit prices or totals.
 * All discounts, volume breaks, custom sizing, and Incoterm adjustments
 * are computed deterministically from verified database records.
 */

export interface VolumeBreakConfig {
  minQuantity: number;
  discountPercent: number; // e.g. 25 (%)
  priceMultiplier?: number; // e.g. 0.75
}

export interface TradeTierPricingInput {
  retailPrice: number;
  quantity?: number;
  tier?: {
    name?: string;
    discountPercent: number;
    priceMultiplier?: number;
    volumeBreaks?: VolumeBreakConfig[];
  } | null;
  customDiscountPercent?: number | null;
  customPriceMultiplier?: number | null;
  currency?: string;
}

export interface TradeTierPricingResult {
  hasTradeAccess: boolean;
  unitRetailPrice: number;
  unitTradePrice: number;
  effectiveDiscountPercent: number;
  effectiveMultiplier: number;
  quantity: number;
  lineRetailTotal: number;
  lineTradeTotal: number;
  totalSavings: number;
  appliedVolumeBreak: VolumeBreakConfig | null;
  currency: string;
}

/**
 * Calculates authoritative trade unit price and line totals based on tier discount
 * and quantity-based volume breaks.
 */
export function calculateTradeTierPrice(input: TradeTierPricingInput): TradeTierPricingResult {
  const retailPrice = Math.max(0, Number(input.retailPrice) || 0);
  const quantity = Math.max(1, Math.floor(Number(input.quantity) || 1));
  const currency = input.currency || "USD";

  // Determine baseline discount & multiplier from custom account override or tier
  let baseDiscountPercent = 0;
  let baseMultiplier = 1;

  if (input.customDiscountPercent !== undefined && input.customDiscountPercent !== null && input.customDiscountPercent > 0) {
    baseDiscountPercent = Math.min(100, Math.max(0, Number(input.customDiscountPercent)));
    baseMultiplier = input.customPriceMultiplier && input.customPriceMultiplier > 0 && input.customPriceMultiplier < 1
      ? Number(input.customPriceMultiplier)
      : (100 - baseDiscountPercent) / 100;
  } else if (input.tier) {
    baseDiscountPercent = Math.min(100, Math.max(0, Number(input.tier.discountPercent || 0)));
    baseMultiplier = input.tier.priceMultiplier && Number(input.tier.priceMultiplier) > 0 && Number(input.tier.priceMultiplier) < 1
      ? Number(input.tier.priceMultiplier)
      : (100 - baseDiscountPercent) / 100;
  } else {
    // No trade tier or discount assigned
    const lineRetailTotal = Math.round(retailPrice * quantity);
    return {
      hasTradeAccess: false,
      unitRetailPrice: retailPrice,
      unitTradePrice: retailPrice,
      effectiveDiscountPercent: 0,
      effectiveMultiplier: 1,
      quantity,
      lineRetailTotal,
      lineTradeTotal: lineRetailTotal,
      totalSavings: 0,
      appliedVolumeBreak: null,
      currency,
    };
  }

  // Check volume breaks (sorted in descending order of minQuantity to match highest qualifying bracket)
  let appliedVolumeBreak: VolumeBreakConfig | null = null;
  let effectiveDiscount = baseDiscountPercent;
  let effectiveMultiplier = baseMultiplier;

  const breaks = Array.isArray(input.tier?.volumeBreaks) ? [...input.tier!.volumeBreaks] : [];
  breaks.sort((a, b) => b.minQuantity - a.minQuantity);

  for (const vb of breaks) {
    if (quantity >= vb.minQuantity) {
      appliedVolumeBreak = vb;
      effectiveDiscount = Math.max(baseDiscountPercent, Number(vb.discountPercent));
      effectiveMultiplier = vb.priceMultiplier && Number(vb.priceMultiplier) > 0 && Number(vb.priceMultiplier) < 1
        ? Number(vb.priceMultiplier)
        : (100 - effectiveDiscount) / 100;
      break;
    }
  }

  const unitTradePrice = Math.round(retailPrice * effectiveMultiplier);
  const lineRetailTotal = Math.round(retailPrice * quantity);
  const lineTradeTotal = Math.round(unitTradePrice * quantity);
  const totalSavings = Math.max(0, lineRetailTotal - lineTradeTotal);

  return {
    hasTradeAccess: true,
    unitRetailPrice: retailPrice,
    unitTradePrice,
    effectiveDiscountPercent: effectiveDiscount,
    effectiveMultiplier,
    quantity,
    lineRetailTotal,
    lineTradeTotal,
    totalSavings,
    appliedVolumeBreak,
    currency,
  };
}

/**
 * Generates an array of volume break price points across standard commercial tiers.
 */
export function generateVolumeBreakTable(
  retailPrice: number,
  tier: {
    name?: string;
    discountPercent: number;
    volumeBreaks?: VolumeBreakConfig[];
  },
  quantities: number[] = [1, 5, 10, 25, 50, 100]
): Array<{
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  savingsPerUnit: number;
  isVolumeBreakApplied: boolean;
}> {
  return quantities.map((qty) => {
    const calc = calculateTradeTierPrice({
      retailPrice,
      quantity: qty,
      tier,
    });
    return {
      quantity: qty,
      unitPrice: calc.unitTradePrice,
      discountPercent: calc.effectiveDiscountPercent,
      savingsPerUnit: Math.max(0, calc.unitRetailPrice - calc.unitTradePrice),
      isVolumeBreakApplied: calc.appliedVolumeBreak !== null,
    };
  });
}

/**
 * Calculates custom rug quotes based on precise dimensions, shape, knotting density/craft,
 * and yarn material selection with trade tier discount applied.
 */
export interface CustomRugQuoteInput {
  lengthFt: number;
  widthFt: number;
  shape?: "RECTANGLE" | "RUNNER" | "ROUND" | "OVAL" | "SQUARE";
  craft?: "HAND_KNOTTED" | "HAND_TUFTED" | "FLATWEAVE";
  material?: "NEW_ZEALAND_WOOL" | "PURE_SILK" | "WOOL_SILK_BLEND" | "BAMBOO_SILK" | "JUTE";
  baseRatePerSqFt?: number; // Base rate in USD per sq ft (default 45)
  tierDiscountPercent?: number; // e.g. 25
  customMultiplier?: number;
  currency?: string;
}

export function calculateCustomRugQuote(input: CustomRugQuoteInput) {
  const length = Math.max(1, Number(input.lengthFt) || 1);
  const width = Math.max(1, Number(input.widthFt) || 1);
  const shape = input.shape || "RECTANGLE";
  const craft = input.craft || "HAND_KNOTTED";
  const material = input.material || "NEW_ZEALAND_WOOL";
  const baseRate = Math.max(10, Number(input.baseRatePerSqFt) || 45);
  const discountPercent = Math.min(100, Math.max(0, Number(input.tierDiscountPercent || 0)));
  const currency = input.currency || "USD";

  // Calculate surface area
  let areaSqFt = 0;
  if (shape === "ROUND") {
    const radius = Math.min(length, width) / 2;
    areaSqFt = Math.PI * radius * radius;
  } else if (shape === "OVAL") {
    areaSqFt = Math.PI * (length / 2) * (width / 2);
  } else {
    areaSqFt = length * width;
  }
  areaSqFt = Math.round(areaSqFt * 100) / 100;
  const areaSqM = Math.round(areaSqFt * 0.092903 * 100) / 100;

  // Craft multiplier
  let craftMultiplier = 1.0;
  if (craft === "HAND_KNOTTED") craftMultiplier = 1.35; // Master weaver knot density
  else if (craft === "HAND_TUFTED") craftMultiplier = 1.0;
  else if (craft === "FLATWEAVE") craftMultiplier = 0.85;

  // Material multiplier
  let materialMultiplier = 1.0;
  if (material === "PURE_SILK") materialMultiplier = 1.85;
  else if (material === "WOOL_SILK_BLEND") materialMultiplier = 1.45;
  else if (material === "NEW_ZEALAND_WOOL") materialMultiplier = 1.15;
  else if (material === "BAMBOO_SILK") materialMultiplier = 1.25;
  else if (material === "JUTE") materialMultiplier = 0.75;

  // Retail baseline calculation
  const retailPerSqFt = Math.round(baseRate * craftMultiplier * materialMultiplier);
  const retailEstimate = Math.round(retailPerSqFt * areaSqFt);

  // Trade discounted price
  const tradeMultiplier = (100 - discountPercent) / 100;
  const tradeEstimate = Math.round(retailEstimate * tradeMultiplier);
  const tradeSavings = Math.max(0, retailEstimate - tradeEstimate);

  return {
    dimensions: {
      lengthFt: length,
      widthFt: width,
      shape,
      areaSqFt,
      areaSqM,
    },
    craft,
    material,
    retailPerSqFt,
    retailEstimate,
    tradeDiscountPercent: discountPercent,
    tradeEstimate,
    tradeSavings,
    currency,
  };
}

/**
 * Validates a client quote/order submission against price-tampering attempts.
 * Returns true if clean, or throws Error / returns tampered details.
 */
export function validatePriceTamper(params: {
  claimedUnitPrice: number;
  dbRetailPrice: number;
  quantity?: number;
  tier?: {
    discountPercent: number;
    priceMultiplier?: number;
    volumeBreaks?: VolumeBreakConfig[];
  } | null;
  customDiscountPercent?: number | null;
  customPriceMultiplier?: number | null;
  allowedDeviationCents?: number; // small rounding tolerance (default $1.00)
}): {
  isAuthentic: boolean;
  authoritativeUnitPrice: number;
  claimedUnitPrice: number;
  divergence: number;
} {
  const authoritative = calculateTradeTierPrice({
    retailPrice: params.dbRetailPrice,
    quantity: params.quantity || 1,
    tier: params.tier,
    customDiscountPercent: params.customDiscountPercent,
    customPriceMultiplier: params.customPriceMultiplier,
  });

  const authoritativeUnitPrice = authoritative.unitTradePrice;
  const claimed = Number(params.claimedUnitPrice);
  const tolerance = params.allowedDeviationCents ?? 1.0;
  const divergence = Math.abs(claimed - authoritativeUnitPrice);

  if (divergence > tolerance) {
    return {
      isAuthentic: false,
      authoritativeUnitPrice,
      claimedUnitPrice: claimed,
      divergence,
    };
  }

  return {
    isAuthentic: true,
    authoritativeUnitPrice,
    claimedUnitPrice: claimed,
    divergence: 0,
  };
}

/**
 * Calculates international landed cost based on Incoterm selection:
 * FOB (Free on Board - atelier port)
 * CIF (Cost, Insurance & Freight - destination port)
 * CFR (Cost & Freight)
 * DDP (Delivered Duty Paid - door with duties & customs cleared)
 */
export function calculateIncotermPrice(params: {
  baseFobPrice: number;
  incoterm: "FOB" | "CIF" | "CFR" | "DDP";
  destinationCountry: string;
  freightEstimate?: number;
  insuranceRatePercent?: number; // default 0.6%
  dutyRatePercent?: number; // default 5.0%
}) {
  const baseFob = Math.max(0, Number(params.baseFobPrice) || 0);
  const incoterm = params.incoterm || "FOB";
  const freight = Math.max(0, Number(params.freightEstimate || 150));
  const insuranceRate = Number(params.insuranceRatePercent ?? 0.6) / 100;
  const dutyRate = Number(params.dutyRatePercent ?? 5.0) / 100;

  if (incoterm === "FOB") {
    return {
      incoterm: "FOB",
      fobAmount: baseFob,
      freightAmount: 0,
      insuranceAmount: 0,
      customsDutyAmount: 0,
      totalCommercialAmount: baseFob,
      description: "Free on Board: Atelier handles Indian export clearance to Mumbai/Delhi port; buyer assumes maritime/air freight and import clearance.",
    };
  }

  if (incoterm === "CFR") {
    const total = baseFob + freight;
    return {
      incoterm: "CFR",
      fobAmount: baseFob,
      freightAmount: freight,
      insuranceAmount: 0,
      customsDutyAmount: 0,
      totalCommercialAmount: total,
      description: "Cost & Freight: Atelier pays freight to destination port; buyer assumes marine insurance and destination port entry duties.",
    };
  }

  if (incoterm === "CIF") {
    const insurance = Math.round(baseFob * insuranceRate);
    const total = baseFob + freight + insurance;
    return {
      incoterm: "CIF",
      fobAmount: baseFob,
      freightAmount: freight,
      insuranceAmount: insurance,
      customsDutyAmount: 0,
      totalCommercialAmount: total,
      description: "Cost, Insurance & Freight: Atelier pays maritime/air freight and marine transit insurance to destination port of arrival.",
    };
  }

  // DDP (Delivered Duty Paid)
  const insurance = Math.round(baseFob * insuranceRate);
  const duty = Math.round((baseFob + freight + insurance) * dutyRate);
  const clearanceAdminFee = 75; // standard customs brokerage declaration fee
  const total = baseFob + freight + insurance + duty + clearanceAdminFee;

  return {
    incoterm: "DDP",
    fobAmount: baseFob,
    freightAmount: freight,
    insuranceAmount: insurance,
    customsDutyAmount: duty + clearanceAdminFee,
    totalCommercialAmount: total,
    description: "Delivered Duty Paid: Door-to-door delivery with all international freight, transit insurance, import tariffs, and customs clearance settled by Knotiq Rugs.",
  };
}
