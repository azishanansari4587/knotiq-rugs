/**
 * Knotiq Rugs — Centralized Company Facts & Anti-Hallucination Guard
 * 
 * STRICT ARCHITECTURAL RULE:
 * This module is the SINGLE SOURCE OF TRUTH for all company, factory,
 * wholesale, bespoke, and logistics facts.
 * 
 * Never invent, guess, or fabricate claims (MOQ, capacity, certifications,
 * lead times, artisan names, transit times, damage windows).
 * Any metric not explicitly confirmed by the business owner remains "TODO_CONFIRM".
 * 
 * Pages consuming unconfirmed facts automatically inherit `noindex, nofollow`
 * and are excluded from the XML sitemap.
 */

export interface CompanyFacts {
  identity: {
    legalName: string;
    tradeName: string;
    establishedYear: number | null; // e.g. 2018 or null
    workshopAddress: {
      street: string;
      city: string;
      district: string;
      state: string;
      postalCode: string;
      country: string;
      fullText: string;
    };
    supportPhone: string;
    whatsappNumber: string;
    supportEmail: string;
    tradeEmail: string;
    operatingHours: string;
    gbpUrl: string | null;
    exportRegistrations: {
      iec: string | null;
      gstin: string | null;
      epchMembership: string | null;
    };
  };
  factory: {
    location: string;
    activeLooms: number | null;
    artisanHeadcount: number | null;
    monthlyCapacitySqFt: number | null;
    certifications: Array<{
      id: string;
      name: string;
      issuer: string;
      verifiedProofUrl: string;
    }>;
    qualityControlStages: string[];
  };
  wholesale: {
    moq: {
      handKnotted: string;
      handTufted: string;
      flatWeave: string;
    };
    leadTimes: {
      inStockDays: string;
      handKnottedWeeks: string;
      handTuftedWeeks: string;
    };
    samplePolicy: {
      isPaid: boolean;
      standardSize: string;
      costDeductedFromBulk: boolean;
      turnaroundDays: string;
    };
    paymentTerms: {
      depositPercentage: number | null;
      balanceDue: string;
      acceptedMethods: string[];
    };
    incotermsSupported: string[];
    displayPublicPrices: boolean;
  };
  custom: {
    minDimensionFt: string;
    maxDimensionFt: string;
    supportedShapes: string[];
    supportedMaterials: string[];
    colorMatchingSystem: string;
    strikeOffTurnaroundDays: string;
    maxDesignRevisions: number | null;
    depositPercentage: number | null;
    isFinalSale: boolean;
  };
  shipping: {
    exportCountriesCount: string;
    primaryCouriers: string[];
    transitTimesByRegion: Record<string, string>;
    packagingLayers: string[];
    transitInsuranceIncluded: boolean;
    defaultIncoterm: string;
  };
  returns: {
    damageClaimWindowHours: number | null;
    standardReturnWindowDays: number | null;
    customRugsReturnable: boolean;
    returnShippingPaidByCustomer: boolean;
    restockingFeePercent: number | null;
    refundProcessingDays: number | null;
    returnDepotLocation: string;
  };
  artisans: {
    consentVerified: boolean;
    profiles: Array<{
      name: string;
      title: string;
      experienceYears: number | null;
      specialization: string;
      imagePlaceholder: string;
    }>;
  };
}

export const COMPANY_FACTS: CompanyFacts = {
  identity: {
    legalName: "TODO_CONFIRM", // Owner must provide registered business name
    tradeName: "Knotiq Rugs",
    establishedYear: null, // TODO_CONFIRM: Year founded
    workshopAddress: {
      street: "TODO_CONFIRM", // Exact workshop street
      city: "Bhadohi",
      district: "Sant Ravidas Nagar",
      state: "Uttar Pradesh",
      postalCode: "221401", // TODO_CONFIRM: exact PIN
      country: "India",
      fullText: "Bhadohi Weaving Belt, Uttar Pradesh 221401, India (TODO_CONFIRM: exact address)",
    },
    supportPhone: "+971-582549695", // TODO_CONFIRM: verify primary contact phone
    whatsappNumber: "+971-582549695",
    supportEmail: "info@knotiqrugs.com",
    tradeEmail: "trade@knotiqrugs.com",
    operatingHours: "Monday – Saturday: 9:00 AM – 6:00 PM IST (TODO_CONFIRM)",
    gbpUrl: null, // TODO_CONFIRM: Google Business Profile map link
    exportRegistrations: {
      iec: null, // TODO_CONFIRM: Importer-Exporter Code
      gstin: null, // TODO_CONFIRM: GST identification
      epchMembership: null, // TODO_CONFIRM: EPCH certification
    },
  },
  factory: {
    location: "Bhadohi-Mirzapur Weaving Cluster, Uttar Pradesh, India",
    activeLooms: null, // TODO_CONFIRM: exact active loom count
    artisanHeadcount: null, // TODO_CONFIRM: exact weaver/artisan count
    monthlyCapacitySqFt: null, // TODO_CONFIRM: monthly production capacity
    certifications: [], // STRICT: Zero certifications until verified proof is provided
    qualityControlStages: [
      "Raw fiber grading and virgin wool staple length inspection",
      "Loom warp tension calibration and knot count verification",
      "Small-batch pot-dye color consistency and lightfastness testing",
      "Traditional herbal river washing and natural tension leveling",
      "Hand pile shearing and edge binding inspection before packaging",
    ],
  },
  wholesale: {
    moq: {
      handKnotted: "TODO_CONFIRM", // e.g. 50 sq ft or 1 piece
      handTufted: "TODO_CONFIRM", // e.g. 100 sq ft or 5 pieces
      flatWeave: "TODO_CONFIRM", // e.g. 100 sq ft or 5 pieces
    },
    leadTimes: {
      inStockDays: "TODO_CONFIRM", // e.g. 2–3 business days
      handKnottedWeeks: "TODO_CONFIRM", // e.g. 6–10 weeks depending on KPSI
      handTuftedWeeks: "TODO_CONFIRM", // e.g. 3–5 weeks
    },
    samplePolicy: {
      isPaid: true,
      standardSize: "1.5 x 1.5 ft (45 x 45 cm)",
      costDeductedFromBulk: true, // TODO_CONFIRM: whether sample fee is credited on bulk PO
      turnaroundDays: "TODO_CONFIRM", // e.g. 10–14 days
    },
    paymentTerms: {
      depositPercentage: null, // TODO_CONFIRM: e.g. 30% or 50% advance
      balanceDue: "TODO_CONFIRM", // e.g. Against Bill of Lading or pre-dispatch inspection
      acceptedMethods: ["Wire Transfer (T/T)", "Letter of Credit (L/C)", "Corporate Credit Card"],
    },
    incotermsSupported: ["DAP (Door Delivery)", "FOB (Mumbai / JNPT)", "CIF", "CFR"],
    displayPublicPrices: false, // Strict: Public wholesale prices hidden behind quote request
  },
  custom: {
    minDimensionFt: "2 x 3 ft (60 x 90 cm)",
    maxDimensionFt: "TODO_CONFIRM", // e.g. 20 x 40 ft seamless loom capacity
    supportedShapes: ["Rectangle", "Round", "Runner", "Oval", "Square", "Organic / Freeform"],
    supportedMaterials: [
      "100% Hand-Spun New Zealand Wool",
      "Highland Tibetan Wool",
      "Mulberry Silk",
      "Bamboo Silk",
      "Linen & Natural Jute",
    ],
    colorMatchingSystem: "Pantone Home + Interiors (TCX) & ARS Color Pom Banks (TODO_CONFIRM)",
    strikeOffTurnaroundDays: "TODO_CONFIRM", // e.g. 10–14 days
    maxDesignRevisions: null, // TODO_CONFIRM: e.g. 3 revisions included
    depositPercentage: null, // TODO_CONFIRM: e.g. 50% deposit before loom warping
    isFinalSale: true, // Custom rugs are strictly bespoke final sale unless structurally defective
  },
  shipping: {
    exportCountriesCount: "50+ Countries Worldwide (TODO_CONFIRM: exact list)",
    primaryCouriers: ["DHL Express", "FedEx International Priority", "Aramex"],
    transitTimesByRegion: {
      northAmerica: "TODO_CONFIRM", // e.g. 5–7 business days
      middleEastGcc: "TODO_CONFIRM", // e.g. 3–5 business days
      unitedKingdomEurope: "TODO_CONFIRM", // e.g. 5–8 business days
      australiaAsiaPacific: "TODO_CONFIRM", // e.g. 6–9 business days
      domesticIndia: "TODO_CONFIRM", // e.g. 3–5 business days
    },
    packagingLayers: [
      "Primary breathable moisture-barrier poly wrap",
      "Reinforced heavy-duty textile canvas / burlap outer casing",
      "Impact-resistant reinforced cylindrical edge guards",
    ],
    transitInsuranceIncluded: true,
    defaultIncoterm: "DAP (Delivered at Place — door delivery, destination duty payable if assessed)",
  },
  returns: {
    damageClaimWindowHours: null, // TODO_CONFIRM: e.g. 48 hours or 7 days with photos
    standardReturnWindowDays: null, // TODO_CONFIRM: e.g. 14 days or 30 days
    customRugsReturnable: false,
    returnShippingPaidByCustomer: true, // TODO_CONFIRM
    restockingFeePercent: null, // TODO_CONFIRM: e.g. 0% or 10%
    refundProcessingDays: null, // TODO_CONFIRM: e.g. 5–7 business days
    returnDepotLocation: "Bhadohi Workshop, Uttar Pradesh, India (TODO_CONFIRM)",
  },
  artisans: {
    consentVerified: false, // STRICT: Set true only after owner provides written artisan consent
    profiles: [], // Keep empty until real artisan names, roles, and consent are provided
  },
};

/**
 * Checks if a specific section or the entire facts registry contains unconfirmed placeholders.
 */
export function hasUnconfirmedFacts(section?: keyof CompanyFacts): boolean {
  if (section) {
    const target = COMPANY_FACTS[section];
    return JSON.stringify(target).includes("TODO_CONFIRM") || JSON.stringify(target).includes("null");
  }
  return JSON.stringify(COMPANY_FACTS).includes("TODO_CONFIRM");
}

/**
 * Returns safe robots meta directives based on fact confirmation status.
 * Any page with unconfirmed facts receives `noindex, nofollow`.
 */
export function getFactRobots(section?: keyof CompanyFacts): {
  index: boolean;
  follow: boolean;
} {
  const isUnconfirmed = hasUnconfirmedFacts(section);
  return {
    index: !isUnconfirmed,
    follow: !isUnconfirmed,
  };
}

