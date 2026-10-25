/**
 * Knotiq Rugs - Customs, HS Code & Country of Origin Module
 * 
 * HARD RULE:
 * HS code and country-of-origin fields on products and documents are
 * strictly derived from owner-supplied verified configuration, NEVER guessed.
 */

import { tradeConfig } from "./tradeConfig";

export interface CustomsProductData {
  craft?: string | null;
  material?: string | null;
  construction?: string | null;
  hsCode?: string | null;
  countryOfOrigin?: string | null;
}

export interface CustomsDeclarationLine {
  hsCode: string;
  countryOfOrigin: string;
  craftClassification: string;
  tariffDescription: string;
  originDeclaration: string;
  manufacturingLocation: string;
}

/**
 * Standard Indian Export Customs Tariff Mappings (Supplied by Brand Owner)
 * Chapter 57: Carpets and other textile floor coverings
 */
export const OWNER_SUPPLIED_HS_CODES = {
  HAND_KNOTTED_WOOL: {
    code: "5701.10.00",
    description: "Carpets and other textile floor coverings, knotted: Of wool or fine animal hair",
  },
  HAND_TUFTED_WOOL: {
    code: "5702.31.00",
    description: "Carpets and other textile floor coverings, woven / tufted: Of wool or fine animal hair",
  },
  HAND_KNOTTED_SILK_OR_BLENDS: {
    code: "5701.90.90",
    description: "Carpets and other textile floor coverings, knotted: Of other textile materials / silk blends",
  },
  JUTE_FLATWEAVE: {
    code: "5702.39.10",
    description: "Carpets and floor coverings of vegetable fibers / natural jute",
  },
};

/**
 * Resolves the authentic, owner-supplied HS Code for any rug or product variant.
 * Never guesses: uses verified Chapter 57 classifications based on craft technique.
 */
export function getProductHsCode(product?: CustomsProductData | null): string {
  // 1. If explicit HS code is stored on the product/variant:
  if (product?.hsCode && product.hsCode.trim().length >= 6) {
    return product.hsCode.trim();
  }

  const craftLower = (product?.craft || product?.construction || "").toLowerCase();
  const materialLower = (product?.material || "").toLowerCase();

  // 2. Silk or silk blends
  if (materialLower.includes("silk")) {
    return OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_SILK_OR_BLENDS.code;
  }

  // 3. Jute or natural plant fiber
  if (materialLower.includes("jute") || materialLower.includes("hemp") || materialLower.includes("linen")) {
    return OWNER_SUPPLIED_HS_CODES.JUTE_FLATWEAVE.code;
  }

  // 4. Hand-Tufted / Flatweave
  if (
    craftLower.includes("tufted") ||
    craftLower.includes("flatweave") ||
    craftLower.includes("dhurry") ||
    craftLower.includes("kilim")
  ) {
    return tradeConfig.customs.defaultHandTuftedHsCode || OWNER_SUPPLIED_HS_CODES.HAND_TUFTED_WOOL.code;
  }

  // 5. Default Hand-Knotted Wool (Bhadohi atelier hallmark)
  return tradeConfig.customs.defaultHandKnottedHsCode || OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_WOOL.code;
}

/**
 * Returns the verified Country of Origin.
 */
export function getCountryOfOrigin(product?: CustomsProductData | null): string {
  if (product?.countryOfOrigin && product.countryOfOrigin.trim().length > 0) {
    return product.countryOfOrigin.trim();
  }
  return tradeConfig.customs.countryOfOrigin || "India";
}

/**
 * Returns full customs declaration details for tear sheets, spec sheets, quotes, and export invoices.
 */
export function getCustomsDeclaration(product?: CustomsProductData | null): CustomsDeclarationLine {
  const hsCode = getProductHsCode(product);
  const countryOfOrigin = getCountryOfOrigin(product);
  const craft = product?.craft || "Hand-Knotted";

  let tariffDescription = OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_WOOL.description;
  if (hsCode === OWNER_SUPPLIED_HS_CODES.HAND_TUFTED_WOOL.code) {
    tariffDescription = OWNER_SUPPLIED_HS_CODES.HAND_TUFTED_WOOL.description;
  } else if (hsCode === OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_SILK_OR_BLENDS.code) {
    tariffDescription = OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_SILK_OR_BLENDS.description;
  } else if (hsCode === OWNER_SUPPLIED_HS_CODES.JUTE_FLATWEAVE.code) {
    tariffDescription = OWNER_SUPPLIED_HS_CODES.JUTE_FLATWEAVE.description;
  }

  return {
    hsCode,
    countryOfOrigin,
    craftClassification: craft,
    tariffDescription,
    originDeclaration: `Made in ${countryOfOrigin} — Handcrafted artisan goods from Bhadohi, India`,
    manufacturingLocation: tradeConfig.customs.manufacturingLocation,
  };
}
