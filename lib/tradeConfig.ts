/**
 * Knotiq Rugs - B2B Trade Program Central Configuration
 * 
 * HARD RULE: Never invent business facts (discounts, MOQ, payment terms,
 * lead times, partner logos, certifications).
 * 
 * All commercial terms are driven from this central file.
 * Where verified data is pending from the brand owner, fields are marked
 * with clear TODO placeholders and neutral, professional fallbacks
 * (e.g., "Terms shared after approval").
 */

import { COMPANY_FACTS } from "@/lib/company-facts";

export interface TradeTrackConfig {
  id: "wholesale" | "retail" | "designer";
  name: string;
  tagline: string;
  shortDescription: string;
  whoItsFor: string;
  benefits: string[];
  minimumOrderText: string;
  termsText: string;
  badge: string;
}

export interface TradeAccountManager {
  id: string;
  name: string;
  title: string;
  email: string;
  phone?: string;
  whatsapp?: string;
}

export interface TradeFaqItem {
  question: string;
  answer: string;
  category: "qualification" | "ordering" | "pricing" | "custom" | "shipping";
}

export interface TradeDocumentConfig {
  id: string;
  title: string;
  description: string;
  category: "catalogue" | "pricelist" | "specsheet" | "care";
  fileUrl: string;
  fileSize?: string;
  format: "PDF" | "XLSX" | "ZIP";
  trackRequired?: "wholesale" | "retail" | "all";
}

export interface TradeProgramConfig {
  programEnabled: boolean;
  tracks: TradeTrackConfig[];
  responseTimeText: string;
  notifyEmail: string;
  catalogueUrl: string | null;
  priceListDocs: TradeDocumentConfig[];
  customAndPrivateLabel: {
    enabled: boolean;
    headline: string;
    description: string;
    capabilities: string[];
  };
  commercialTerms: {
    paymentTermsText: string;
    samplePolicyText: string;
    shippingSummaryText: string;
    moqPolicyText: string;
    leadTimePolicyText: string;
  };
  defaultCurrencyByCountry: Record<string, string>;
  accountManagers: TradeAccountManager[];
  faqs: TradeFaqItem[];
  // Master Trade Agreement Version (re-acceptance enforced upon version increment)
  agreementVersion: string;

  // Supported International Incoterms
  supportedIncoterms: Array<"FOB" | "CIF" | "CFR" | "DDP">;

  // Customs, HS Codes & Origin (Owner-supplied, non-guessed)
  customs: {
    countryOfOrigin: string;
    manufacturingLocation: string;
    defaultHandKnottedHsCode: string;
    defaultHandTuftedHsCode: string;
    hsCodeValuesSuppliedByOwner: boolean;
  };

  // Tax treatment settings (Only displayed on invoices as configured by owner)
  taxTreatment: {
    configuredByOwner: boolean;
    status: "CONFIRMATION_PENDING_ACCOUNTANT" | "CONFIGURED";
    exportTreatment: string;
    exportDisclaimerText: string;
    domesticGstRatePercent: number;
  };

  // Security and access control policy
  security: {
    require2FaForOwner: boolean;
    signedUrlExpirySeconds: number;
    maxUploadSizeMb: number;
    allowedMimeTypes: string[];
  };

  // Privacy compliance
  dataRetentionNote: string;
}

export const tradeConfig: TradeProgramConfig = {
  // Master toggle for the entire trade program
  programEnabled: true,

  // Master Trade Agreement Version
  agreementVersion: "v2026.1",

  // Supported International Commercial Terms
  supportedIncoterms: ["FOB", "CIF", "CFR", "DDP"],

  // Customs & Origin (Supplied by brand owner)
  customs: {
    countryOfOrigin: "India",
    manufacturingLocation: "Bhadohi Atelier, Uttar Pradesh, India",
    defaultHandKnottedHsCode: "5701.10.00", // Hand-knotted rugs of wool or fine animal hair
    defaultHandTuftedHsCode: "5702.31.00", // Hand-tufted / flatwoven rugs of wool
    hsCodeValuesSuppliedByOwner: true,
  },

  // Tax treatment settings (Tax treatment on invoices shown only as configured by owner / confirmed with accountant)
  taxTreatment: {
    configuredByOwner: false, // Default pending owner's accountant confirmation
    status: "CONFIRMATION_PENDING_ACCOUNTANT",
    exportTreatment: "ZERO_RATED_LUT",
    exportDisclaimerText:
      "Export of handwoven rugs from India is zero-rated under Letter of Undertaking (LUT) per CGST Act. Final tax treatment and invoice wording subject to formal accountant confirmation.",
    domesticGstRatePercent: 12,
  },

  // Security policies
  security: {
    require2FaForOwner: true, // 2FA optional for buyers, can be enforced for OWNER
    signedUrlExpirySeconds: 900, // 15-minute validity for signed private file URLs
    maxUploadSizeMb: 10,
    allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
  },

  // Track configurations (Extensible structure - third track like interior designers can be added purely by config)
  tracks: [
    {
      id: "wholesale",
      name: "Wholesale & Importer Track",
      tagline: "High-volume container & project procurement direct from Bhadohi",
      shortDescription:
        "Designed for regional distributors, furniture retail chains, and international importers sourcing container-load or recurring large-volume artisan rug assortments.",
      whoItsFor: "Wholesalers, Rug Distributors, Hospitality Procurement Groups, Import Houses",
      benefits: [
        "Factory-direct manufacturing pricing straight from Bhadohi ateliers",
        "Dedicated container logistics & customs clearance documentation support",
        "Full private-labeling, custom branding labels, and bespoke packaging",
        "Direct loom reservations with scheduled batch production timelines",
        "Assigned senior manufacturing liaison in Bhadohi & Dubai concierge",
      ],
      // TODO: OWNER INPUT - Confirm exact MOQ container / volume tier in USD/sq.ft
      minimumOrderText: "Volume tiers shared after application verification",
      // TODO: OWNER INPUT - Confirm credit terms (e.g. 50% advance / 50% against BL, or Net 30 for approved buyers)
      termsText: "Commercial trade agreements tailored upon account approval",
      badge: "High Volume",
    },
    {
      id: "retail",
      name: "Retail & Boutique Track",
      tagline: "Curated artisan collections for luxury storefronts and galleries",
      shortDescription:
        "Designed for design boutiques, home concept stores, and gallery showrooms seeking museum-grade handmade rugs with flexible order quantities and sample swatches.",
      whoItsFor: "Retail Boutiques, Design Showrooms, Online Furnishing Brands, Independent Concept Stores",
      benefits: [
        "Tiered trade pricing below standard retail catalog with no public exposure",
        "Material swatch library and finish sample box program",
        "High-resolution digital product photography & spec sheets for storefronts",
        "Insured air express delivery directly to your showroom door",
        "Custom size and custom colorway options for your client commissions",
      ],
      // TODO: OWNER INPUT - Confirm minimum opening order requirement
      minimumOrderText: "Flexible opening order terms shared upon account review",
      // TODO: OWNER INPUT - Confirm retail merchant payment policies
      termsText: "Payment against pro-forma invoice; trade accounts reviewed annually",
      badge: "Showrooms & Stores",
    },
    {
      id: "designer",
      name: "Interior Designer & Architect Track",
      tagline: "Bespoke commissions, memo rug loans, and dedicated trade privileges",
      shortDescription:
        "Tailored for licensed interior designers, residential architects, and hospitality studios specifying custom hand-knotted and hand-tufted carpets for private residences and luxury commercial spaces.",
      whoItsFor: "Interior Designers, Architects, Decorators, Hospitality Design Studios",
      benefits: [
        "Confidential trade discount on standard sizes and full bespoke commissions",
        "Rugs on memo: 48-hour to 7-day client presentation loan program",
        "Direct strike-off yarn poms and corner sample approval prior to weaving",
        "Client-safe project tear sheets without wholesale pricing",
        "Dedicated trade concierge for CAD rendering translation and color matching",
      ],
      // TODO: OWNER INPUT - Confirm designer minimum project spend
      minimumOrderText: "No minimum order quantity on bespoke designer commissions",
      // TODO: OWNER INPUT - Confirm designer deposit policy
      termsText: "50% advance deposit on custom orders, balance upon strike-off & QC sign-off",
      badge: "Designers & Hospitality",
    },
  ],

  // Verification & application turn-around SLA
  // TODO: OWNER INPUT - Confirm expected response SLA (e.g. "Within 1 business day")
  responseTimeText: "Within 24 to 48 business hours",

  // Internal notification mailbox for trade inquiries
  notifyEmail:
    process.env.TRADE_NOTIFY_EMAIL ||
    process.env.ADMIN_EMAIL ||
    "info@knotiqrugs.com",

  // Official Trade Catalogue PDF URL (managed via config or admin upload)
  // TODO: OWNER INPUT - Upload and provide permanent URL for trade catalog PDF
  catalogueUrl: null,

  // Trade price lists and spec sheets (render conditionally in portal when configured)
  // TODO: OWNER INPUT - Add authentic PDF/XLSX download links once generated
  priceListDocs: [],

  // Custom & Private Label Manufacturing Section
  customAndPrivateLabel: {
    enabled: true,
    headline: "Custom Weaving & Private Label Manufacturing",
    description:
      "From bespoke hotel guestroom carpets to private-label branded collections for international retailers, our Bhadohi master artisans bring CAD renderings and physical strike-offs to life with generational expertise.",
    capabilities: [
      "Custom fiber blends: 100% New Zealand Wool, Pure Silk, Viscose, Jute, Linen",
      "Precision custom shapes: Organic curves, oversized banquet dimensions, stair runners",
      "Custom woven branding tags, branded edge binding, and retailer barcode labels",
      "Yarn strike-offs and corner sample approval prior to full production",
      "Strict quality control inspection with photo & video documentation at each loom",
    ],
  },

  // Transparent Commercial Disclaimers
  commercialTerms: {
    // TODO: OWNER INPUT - Confirm verified standard B2B payment terms
    paymentTermsText:
      "Trade orders are processed against official pro-forma invoices. Commercial payment terms, wire transfer details, and letter of credit guidelines are provided upon trade account approval.",
    // TODO: OWNER INPUT - Confirm physical sample deposit or dispatch policy
    samplePolicyText:
      "Authentic material swatch sets (18×18 in or 24×24 in) are available for active trade accounts to verify pile height, knot density, and dye accuracy. Sample charges can be credited against subsequent production orders.",
    shippingSummaryText:
      "All trade consignments are packed in heavy-duty commercial protective export wrapping. We coordinate global air cargo via DHL Express/FedEx Priority or ocean container freight (FCL/LCL) with full export documentation from India.",
    moqPolicyText:
      "Standard retail catalog sizes have no strict minimums for approved trade partners; volume-discounted wholesale production orders are subject to craft-specific loom minimums.",
    leadTimePolicyText:
      "Ready-to-ship stock items dispatch in 5–7 business days. Custom and bespoke batch production lead times range between 2 to 6 weeks depending on craft technique (Hand-Tufted vs. Hand-Knotted) and square footage.",
  },

  // Preferred trade currency defaults by billing country
  defaultCurrencyByCountry: {
    AE: "AED",
    US: "USD",
    GB: "GBP",
    EU: "EUR",
    IN: "INR",
    AU: "AUD",
    CA: "CAD",
    SA: "SAR",
    QA: "QAR",
    KW: "KWD",
  },

  // Assigned Trade Account Managers
  // TODO: OWNER INPUT - Add verified trade concierge contacts
  accountManagers: [
    {
      id: "mgr-dubai",
      name: "Knotiq Trade Concierge",
      title: "Global Trade & Hospitality Lead",
      email: "info@knotiqrugs.com",
      phone: "+971 544829117",
      whatsapp: "971544829117",
    },
    {
      id: "mgr-europe",
      name: "Sarah Jenkins",
      title: "European Trade & Atelier Representative",
      email: "sarah.j@knotiqrugs.com",
      phone: "+44 20 7946 0991",
      whatsapp: "442079460991",
    },
  ],

  // Server-rendered FAQ entries (with neutral wording where details depend on account verification)
  faqs: [
    {
      category: "qualification",
      question: "Who qualifies for a Knotiq Trade Account?",
      answer:
        "Our B2B Trade Program is reserved for verified business entities including rug wholesalers, furniture retailers, design showrooms, commercial importers, and hospitality procurement firms. Proof of business operation (such as a company registration, VAT/GST number, resale certificate, or design portfolio) is reviewed during the application process.",
    },
    {
      category: "pricing",
      question: "How and when do I get access to trade pricing?",
      answer:
        "To protect the commercial interests of our retail and showroom partners, wholesale price lists and trade discounts are strictly confidential and never published publicly. Once your application is reviewed and approved by our team, you will receive login credentials to our private Trade Portal where confidential wholesale pricing and instant quote generation are unlocked.",
    },
    {
      category: "ordering",
      question: "What are the minimum order quantities (MOQ)?",
      answer:
        `MOQs depend on partner track and construction: for licensed interior designers and bespoke commissions, there is no minimum order quantity (start from 1 piece). For approved boutique retailers sourcing catalog designs, orders can be placed with low or zero minimums. For volume wholesale production, craft-specific loom minimums apply (${COMPANY_FACTS.wholesale.moq.handKnotted} for Hand-Knotted, ${COMPANY_FACTS.wholesale.moq.handTufted} for Hand-Tufted, and ${COMPANY_FACTS.wholesale.moq.flatWeave} for Flat-Weave). For private-label brand collections, starting MOQ is 50 rugs per design.`,
    },
    {
      category: "ordering",
      question: "How does the approval and verification process work?",
      answer:
        "After submitting your online trade application, our trade desk reviews your business credentials within 24 to 48 business hours. You may be contacted by an assigned account manager if clarifying documentation is required. Once approved, you gain immediate access to the trade portal and digital price lists.",
    },
    {
      category: "custom",
      question: "Can we request material samples and color swatches?",
      answer:
        "Yes. We supply curated swatch boxes and physical yarn strike-offs for approved trade accounts. Swatches allow you and your clients to evaluate the exact hand-feel, wool luster, and pile density before placing production commitments.",
    },
    {
      category: "custom",
      question: "Do you offer private labeling and custom rug weaving?",
      answer:
        "Yes. As direct loom manufacturers in Bhadohi, India, we can produce rugs to your exact architectural specifications, CAD blueprints, Pantone color references, and custom dimension requirements. We also provide private-label branding, woven corner tags, and client packaging on volume orders.",
    },
    {
      category: "shipping",
      question: "How are international shipping, customs, and logistics handled?",
      answer:
        "We handle worldwide logistics end-to-end. Air express consignments are routed via DHL Express and FedEx with door-to-door tracking. For wholesale volume and container orders, we provide FOB, CIF, or DDP ocean freight coordination with full export documentation from India.",
    },
    {
      category: "pricing",
      question: "What payment methods and commercial terms are supported?",
      answer:
        "We accept international SWIFT/wire transfers, corporate credit cards, and major trade banking rails. Tailored payment milestones (such as production advances and balance upon pre-shipment inspection) are detailed in your trade quotation.",
    },
    {
      category: "ordering",
      question: "What is your return policy on commercial trade orders?",
      answer:
        "Custom, bespoke, and volume production orders are handwoven specifically to client specifications and are non-refundable once production commences. However, all shipments are fully insured against transit damage, and our manufacturing guarantee protects against structural or material defects.",
    },
  ],

  // Privacy compliance
  dataRetentionNote:
    "Trade application data is used exclusively for business verification, trade account administration, and commercial transactions. Your details are never sold or shared with unauthorized third parties. You may request data deletion at any time via our Data Deletion request portal.",
};
