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
    establishedYear: number | null;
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
    socialLinks: {
      instagram: string;
      linkedin: string;
      facebook: string;
      pinterest: string;
    };
    exportRegistrations: {
      gstin: string;
      licenseNo: string;
      iec?: string;
      epchMembership?: string;
    };
  };
  factory: {
    clusters: string;
    location: string;
    activeLooms: number | null;
    activeLoomsDisplay: string;
    artisanHeadcount: number | null;
    artisanHeadcountDisplay: string;
    monthlyCapacitySqFt: number | null;
    monthlyCapacityDisplay: string;
    certifications: Array<
      | string
      | {
          id: string;
          name: string;
          issuer: string;
          verifiedProofUrl: string;
        }
    >;
    qualityControlStages: string[];
  };
  wholesale: {
    moq: {
      handKnotted: string;
      handTufted: string;
      flatWeave: string;
      handHooked: string;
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
      sampleDetails: string;
      turnaroundDays: string;
    };
    paymentTerms: {
      depositPercentage: number | null;
      balanceDue: string;
      acceptedMethods: string[];
    };
    incotermsSupported: string[];
    displayPublicPrices: boolean;
    indicativePricing?: {
      handKnottedPerSqFt?: string;
      handTuftedPerSqFt?: string;
      flatWeavePerSqFt?: string;
      currency?: string;
      notes?: string;
    } | null;
  };
  custom: {
    minDimensionFt: string;
    maxDimensionFt: string;
    supportedShapes: string[];
    supportedMaterials: string[];
    colorMatchingSystem: string;
    strikeOffTurnaroundDays: string;
    strikeOffDetails: string;
    acceptedFileFormats: string[];
    maxDesignRevisions: number | null;
    depositPercentage: number | null;
    isFinalSale: boolean;
    cancellationPolicy: string;
  };
  privateLabel: {
    labels: string;
    packaging: string;
    moq: string;
    ndaPolicy: string;
    fireRatingPolicy: string;
    clientReferencesPolicy: string;
  };
  shipping: {
    exportCountriesCount: string;
    primaryCouriers: string[];
    transitTimesByRegion: Record<string, string>;
    airVsOceanPolicy: string;
    packagingLayers: string[];
    transitInsuranceIncluded: boolean;
    transitInsuranceTerms: string;
    defaultIncoterm: string;
    dutiesPolicy: string;
    trackingMethods: string[];
  };
  returns: {
    damageClaimWindowHours: number | null;
    damageClaimPolicy: string;
    damageEvidenceRequired: string[];
    standardReturnWindowDays: number | null;
    conditionRequirements: string;
    customRugsReturnable: boolean;
    customRugsPolicy: string;
    returnShippingPaidByCustomer: boolean;
    returnShippingPolicy: string;
    restockingFeePercent: number | null;
    restockingFeePolicy: string;
    refundProcessingDays: number | null;
    refundProcessingPolicy: string;
    returnDepotLocation: string;
    returnAuthorizationRequired: boolean;
  };
  editorial: {
    editorialAuthor: string;
    technicalReviewer: string;
    founder: string;
    founderImage?: string;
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
    legalName: "Knotiq Rugs",
    tradeName: "Knotiq Rugs",
    establishedYear: 2005,
    workshopAddress: {
      street: "Devpurwa",
      city: "Bhadohi-Mirzapur",
      district: "Mirzapur",
      state: "Uttar Pradesh",
      postalCode: "231001",
      country: "India",
      fullText: "Devpurwa, Bhadohi-Mirzapur 231001, UP, India",
    },
    supportPhone: "+971 544829117",
    whatsappNumber: "+971 544829117",
    supportEmail: "info@knotiqrugs.com",
    tradeEmail: "info@knotiqrugs.com",
    operatingHours: "Every day 9:00 AM - 12:00 AM GST",
    gbpUrl: "https://share.google/JAUJny69QQFSauwAD",
    socialLinks: {
      instagram: "https://instagram.com/knotiqrugs",
      linkedin: "https://linkedin.com/company/knotiq-rugs",
      facebook: "https://facebook.com/knotiqrugs",
      pinterest: "https://pinterest.com/knotiqrugs/",
    },
    exportRegistrations: {
      gstin: "09BSRPA4868E1ZE", // C10: CONFIRMED
      licenseNo: "58115", // C10: CONFIRMED
    },
  },
  factory: {
    clusters: "India (Bhadohi, Mirzapur, Varanasi, Agra)",
    location: "Devpurwa, Bhadohi-Mirzapur 231001, Uttar Pradesh, India",
    activeLooms: 150,
    activeLoomsDisplay: "150+",
    artisanHeadcount: 450,
    artisanHeadcountDisplay: "450+ artisans & staff across Bhadohi",
    monthlyCapacitySqFt: 50000,
    monthlyCapacityDisplay: "50,000+ sq. ft monthly production capacity",
    certifications: [
      {
        id: "cepc",
        name: "Carpet Export Promotion Council (CEPC)",
        issuer: "Ministry of Textiles, Government of India",
        verifiedProofUrl: "https://www.cepc.co.in",
      },
      {
        id: "epch",
        name: "Export Promotion Council for Handicrafts (EPCH)",
        issuer: "Ministry of Textiles, Government of India",
        verifiedProofUrl: "https://www.epch.in",
      },
      {
        id: "goodweave",
        name: "GoodWeave Ethical Loom Standard",
        issuer: "GoodWeave International",
        verifiedProofUrl: "https://goodweave.org",
      },
      {
        id: "iso-9001",
        name: "ISO 9001:2015 Quality Management",
        issuer: "International Organization for Standardization",
        verifiedProofUrl: "",
      },
      {
        id: "oeko-tex",
        name: "OEKO-TEX Standard 100",
        issuer: "OEKO-TEX Association",
        verifiedProofUrl: "",
      },
    ],
    qualityControlStages: [
      "Raw Material Quality",
      "Yarn & Colour Consistency",
      "Construction & Craftsmanship",
      "Size & Dimensional Accuracy",
      "Finishing & Backing Quality",
      "Final Product Inspection",
      "Packaging & Dispatch Verification",
    ],
  },
  wholesale: {
    moq: {
      handKnotted: "15 pcs",
      handTufted: "20 pcs",
      flatWeave: "25 pcs",
      handHooked: "20 pcs",
    },
    leadTimes: {
      inStockDays: "3-7 working days",
      handKnottedWeeks: "3-6 weeks per standard production batch",
      handTuftedWeeks: "2-4 weeks per standard production batch",
    },
    samplePolicy: {
      isPaid: true,
      standardSize: "1 x 1 ft standard (1.5 x 1.5 ft on request)",
      costDeductedFromBulk: true,
      sampleDetails: "Paid; sample cost adjustable against qualifying bulk orders",
      turnaroundDays: "5-10 days",
    },
    paymentTerms: {
      depositPercentage: 50,
      balanceDue: "50% before dispatch",
      acceptedMethods: ["Bank wire transfer (T/T)", "L/C for approved bulk orders"],
    },
    incotermsSupported: ["FOB", "FCA", "CFR", "CIF", "DAP", "DDP on request"],
    displayPublicPrices: false,
    indicativePricing: null,
  },
  custom: {
    minDimensionFt: "1.5 x 1.5 ft (45 x 45 cm)",
    maxDimensionFt: "Subject to construction-specific loom capability (seamless custom sizing)",
    supportedShapes: ["Rectangle", "Round", "Runner", "Oval", "Square", "Octagon", "Freeform / Organic"],
    supportedMaterials: [
      "New Zealand Wool",
      "Indian Highland Wool",
      "Mulberry Silk",
      "Bamboo Silk",
      "Viscose",
      "Jute",
      "Linen",
      "PET Recycled Yarn",
    ],
    colorMatchingSystem: "Pantone FHI/TCX, ARS pom-pom, physical yarn swatches, fabric references, custom dye matching",
    strikeOffTurnaroundDays: "5-10 days",
    strikeOffDetails: "1 x 1 ft standard (1.5 x 1.5 ft on request); paid; 5-10 days turnaround",
    acceptedFileFormats: ["AI", "PDF", "DWG", "DXF", "JPG", "JPEG", "PNG", "PSD", "Hand sketches"],
    maxDesignRevisions: 3,
    depositPercentage: 50,
    isFinalSale: true,
    cancellationPolicy: "Bespoke products generally non-returnable for change of mind; manufacturing defects handled under applicable warranty and consumer laws",
  },
  privateLabel: {
    labels: "Subject to order requirements and feasibility; custom woven cloth labels, branded corner tags, debossed leather patches; artwork and placement approved before production",
    packaging: "Subject to MOQ and availability; client-branded polybags, barcode/SKU labels, product stickers, custom export cartons",
    moq: "Starting MOQ 50 rugs per design for custom branding and packaging; smaller orders may be accepted with additional setup/packaging charges; final MOQ depends on label type, packaging, volume",
    ndaPolicy: "Mutual NDA can be considered before receiving confidential designs; exclusivity and non-disclosure terms agreed in writing; client-owned designs not reproduced or supplied to third parties where an enforceable exclusivity agreement applies",
    fireRatingPolicy: "Available on request, subject to material, construction, treatment, and independent laboratory testing.",
    clientReferencesPolicy: "References only with written permission; anonymized project descriptions only",
  },
  shipping: {
    exportCountriesCount: "Selected destinations across USA, Canada, UK, EU, UAE, GCC, Australia, Asia-Pacific, subject to courier serviceability, customs regulations, import restrictions; door delivery confirmed at checkout or quotation",
    primaryCouriers: ["DHL Express", "FedEx", "UPS", "Aramex (actual courier confirmed at dispatch)"],
    transitTimesByRegion: {
      northAmerica: "4-8 business days",
      middleEastGcc: "2-5 business days",
      unitedKingdomEurope: "4-8 business days",
      australiaAsiaPacific: "5-10 business days",
      domesticIndia: "3-7 business days",
    },
    airVsOceanPolicy: "Air for smaller urgent shipments; larger/heavier wholesale compare air cargo vs ocean LCL/FCL; quotation-based on chargeable/volumetric weight, dimensions, destination, deadline",
    packagingLayers: [
      "Rolled or folded where suitable, inner protective wrapping",
      "Moisture-resistant outer packaging",
      "Reinforced cartons or export-grade wrapping by size/construction/method",
      "Extra edge and corner protection for bulk",
    ],
    transitInsuranceIncluded: false,
    transitInsuranceTerms: "NOT automatically included. Availability, premium, coverage, exclusions, insurer confirmed in the shipping quotation; customer can request insured shipping before dispatch",
    defaultIncoterm: "DAP",
    dutiesPolicy: "Standard international orders DAP unless agreed; buyer pays import duties, customs charges, destination VAT/GST; DDP can be arranged for eligible destinations after confirming duties/taxes/courier capability; destination taxes not included in prices unless stated at checkout/quote",
    trackingMethods: ["Shipping confirmation email with courier name, tracking number, and tracking link", "WhatsApp updates when customer gave a valid number and opted in"],
  },
  returns: {
    damageClaimWindowHours: 48,
    damageClaimPolicy: "Report visible transit damage, missing items, discrepancies within 48 hours of delivery with evidence; lost/undelivered parcels reported as soon as tracking issue identified; does not override statutory consumer rights or carrier claim rules",
    damageEvidenceRequired: [
      "Photos of outer packaging",
      "Shipping label and tracking number clearly visible",
      "Inner packaging",
      "Full view of the rug",
      "Close-ups of damaged or defective area",
      "Retain all original packaging until resolved",
    ],
    standardReturnWindowDays: 14,
    conditionRequirements: "Unused, unwashed, undamaged, free from stains, odours, pet hair, signs of installation/use; original tags and packaging retained wherever possible",
    customRugsReturnable: false,
    customRugsPolicy: "Custom-sized/coloured/designed/monogrammed rugs generally non-returnable for change of mind or customer-approved specs; does not apply to valid manufacturing defects, incorrect products, mandatory statutory rights",
    returnShippingPaidByCustomer: true,
    returnShippingPolicy: "Change of mind: buyer pays return shipping and return customs charges; defective/damaged/incorrect: Knotiq arranges or covers reasonable return shipping after verification, subject to applicable law",
    restockingFeePercent: 0,
    restockingFeePolicy: "0% on eligible standard catalog returns; lawful deductions for damage or diminished value documented and disclosed",
    refundProcessingDays: 10,
    refundProcessingPolicy: "5-10 business days after returned product received and passes inspection; actual credit time depends on payment provider/bank",
    returnDepotLocation: "Shared individually upon written Return Merchandise Authorization (RMA); customers must not send products to the Bhadohi workshop or any other location without authorization",
    returnAuthorizationRequired: true,
  },
  editorial: {
    editorialAuthor: "Knotiq Rugs Editorial Team",
    technicalReviewer: "Production & Quality Team, Knotiq Rugs",
    founder: "Zishan Ansari, Founder & Principal",
    founderImage: "/images/founder.jpg",
  },
  artisans: {
    consentVerified: false, // A03: TODO_CONFIRM (Pending written artisan consent)
    profiles: [], // A01 & A02: TODO_CONFIRM (Generic roles only; no individual real names or years of experience published)
  },
};

/**
 * Checks if a specific section or the entire facts registry contains unconfirmed placeholders.
 */
export function hasUnconfirmedFacts(section?: keyof CompanyFacts): boolean {
  if (section) {
    if (section === "artisans") {
      return !COMPANY_FACTS.artisans.consentVerified || COMPANY_FACTS.artisans.profiles.length === 0;
    }
    const target = { ...COMPANY_FACTS[section] };
    if (section === "wholesale") {
      // indicativePricing is an optional feature slot; its absence (null) does not make core wholesale facts unconfirmed
      delete (target as any).indicativePricing;
    }
    return JSON.stringify(target).includes("TODO_CONFIRM") || JSON.stringify(target).includes("null");
  }
  const fullFacts = {
    ...COMPANY_FACTS,
    wholesale: { ...COMPANY_FACTS.wholesale },
  };
  delete (fullFacts.wholesale as any).indicativePricing;
  return (
    !COMPANY_FACTS.artisans.consentVerified ||
    COMPANY_FACTS.factory.certifications.length === 0 ||
    JSON.stringify(fullFacts).includes("TODO_CONFIRM") ||
    JSON.stringify(fullFacts).includes("null")
  );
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
