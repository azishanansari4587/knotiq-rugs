/**
 * Knotiq Rugs - B2B International Commercial Terms (Incoterms 2020) Rules
 * 
 * Defines standard responsibilities, freight obligations, insurance allocation,
 * and duties/taxes wording for FOB, CIF, CFR, and DDP export orders from India.
 */

export type IncotermCode = "FOB" | "CIF" | "CFR" | "DDP" | "DAP";

export interface IncotermSpecification {
  code: IncotermCode;
  name: string;
  shortDescription: string;
  sellerResponsibility: string;
  buyerResponsibility: string;
  dutiesAndTaxesWording: string;
  freightCoveredBy: "SELLER" | "BUYER";
  insuranceCoveredBy: "SELLER" | "BUYER";
  importDutiesCoveredBy: "SELLER" | "BUYER";
  defaultNamedPort: string;
}

export const INCOTERMS_REGISTRY: Record<IncotermCode, IncotermSpecification> = {
  DAP: {
    code: "DAP",
    name: "Delivered at Place",
    shortDescription:
      "Seller delivers goods to the buyer's specified door/premises ready for unloading. Destination import customs clearance, local tariffs, and destination taxes are the responsibility of the buyer.",
    sellerResponsibility:
      "Indian export customs clearance, international air express/ocean freight, door transit insurance, and courier transport to buyer's address.",
    buyerResponsibility:
      "Destination import customs clearance, local tariffs, entry duties, and domestic VAT/GST (if assessed by local customs authority).",
    dutiesAndTaxesWording:
      "Delivered to door. Local import duties, customs tariffs, and destination VAT (if assessed by destination authorities) are payable directly by the recipient to the courier (e.g. DHL/FedEx/Aramex) upon delivery. Knotiq does not estimate or pre-collect destination duties.",
    freightCoveredBy: "SELLER",
    insuranceCoveredBy: "SELLER",
    importDutiesCoveredBy: "BUYER",
    defaultNamedPort: "Buyer's Delivery Address",
  },
  FOB: {
    code: "FOB",
    name: "Free on Board",
    shortDescription:
      "Seller delivers goods on board the vessel nominated by the buyer at the named port of shipment in India.",
    sellerResponsibility:
      "Packaging, Indian export customs clearance, inland transport from Bhadohi to port, port loading charges.",
    buyerResponsibility:
      "International ocean/air freight, transit marine insurance, destination import customs clearance, import tariffs, and local VAT/GST.",
    dutiesAndTaxesWording:
      "Seller clears export from India. Ocean/air freight, destination customs clearance, import duties, harbor tariffs, and local VAT/GST are payable solely by the Buyer.",
    freightCoveredBy: "BUYER",
    insuranceCoveredBy: "BUYER",
    importDutiesCoveredBy: "BUYER",
    defaultNamedPort: "Nhava Sheva (JNPT) / Mumbai Port / IGI Airport Delhi, India",
  },
  CFR: {
    code: "CFR",
    name: "Cost and Freight",
    shortDescription:
      "Seller clears goods for export and delivers them on board the vessel and pays the ocean/air freight to the named destination port.",
    sellerResponsibility:
      "Packaging, Indian export clearance, loading, and international freight to the buyer's destination port.",
    buyerResponsibility:
      "Marine transit insurance, destination port unloading, destination customs clearance, import tariffs, and local VAT/GST.",
    dutiesAndTaxesWording:
      "Seller covers international freight to destination port. Marine insurance, import customs clearance, import tariffs, harbor fees, and local taxes are payable by the Buyer upon vessel arrival.",
    freightCoveredBy: "SELLER",
    insuranceCoveredBy: "BUYER",
    importDutiesCoveredBy: "BUYER",
    defaultNamedPort: "Buyer's Destination Port (Discharge Port)",
  },
  CIF: {
    code: "CIF",
    name: "Cost, Insurance & Freight",
    shortDescription:
      "Seller delivers goods on board the vessel, pays freight to destination port, and procures marine transit insurance covering cargo in transit.",
    sellerResponsibility:
      "Packaging, Indian export clearance, ocean/air freight, and Institute Cargo Clauses transit insurance to named destination port.",
    buyerResponsibility:
      "Destination port handling, import customs clearance, import tariffs, entry documentation, and local VAT/GST.",
    dutiesAndTaxesWording:
      "Seller covers international freight and transit cargo insurance. Destination import customs clearance, customs tariffs, port terminal handling, and local VAT/taxes are payable by the Buyer.",
    freightCoveredBy: "SELLER",
    insuranceCoveredBy: "SELLER",
    importDutiesCoveredBy: "BUYER",
    defaultNamedPort: "Buyer's Destination Port / Airport",
  },
  DDP: {
    code: "DDP",
    name: "Delivered Duty Paid",
    shortDescription:
      "Seller delivers goods to buyer's warehouse/showroom, cleared for import with all destination tariffs and taxes paid.",
    sellerResponsibility:
      "Full door-to-door transit: Indian export clearance, air/ocean freight, transit insurance, destination import clearance, and pre-paid customs duties and local taxes.",
    buyerResponsibility: "Receiving and unloading goods at the specified delivery address.",
    dutiesAndTaxesWording:
      "All door-to-door freight, insurance, import customs clearance fees, import tariffs, and applicable destination VAT/taxes are fully included and settled by the Seller.",
    freightCoveredBy: "SELLER",
    insuranceCoveredBy: "SELLER",
    importDutiesCoveredBy: "SELLER",
    defaultNamedPort: "Buyer's Named Showroom / Project Site",
  },
};

/**
 * Returns complete Incoterm details and duties/taxes legal clause for quotes, invoices, and export documents.
 */
export function getIncotermDetails(code?: string | null, namedPlace?: string): IncotermSpecification {
  const normalized = ((code || "FOB").toUpperCase() as IncotermCode) in INCOTERMS_REGISTRY
    ? ((code || "FOB").toUpperCase() as IncotermCode)
    : "FOB";

  const spec = INCOTERMS_REGISTRY[normalized];

  if (namedPlace) {
    return {
      ...spec,
      defaultNamedPort: namedPlace,
    };
  }

  return spec;
}

/**
 * Formats standard Incoterm legal clause for commercial invoices, pro-forma quotes, and packing lists.
 */
export function formatIncotermClauseForDocument(code: string, namedPlace?: string): string {
  const spec = getIncotermDetails(code, namedPlace);
  const place = namedPlace || spec.defaultNamedPort;
  return `Incoterm: ${spec.code} (${spec.name}) — ${place}. Duties & Taxes: ${spec.dutiesAndTaxesWording}`;
}

export interface DestinationIncotermAdvisory {
  code: IncotermCode | "DOMESTIC";
  title: string;
  summary: string;
  dutiesNotice: string;
  isDutyFreeOrPrecalculated: boolean;
  requiresCustomerCustomsPayment: boolean;
  transitInsuranceText: string;
}

/**
 * Resolves destination duties, taxes, and courier incoterm advisory.
 * CRITICAL RULE: Never state a duty amount you cannot compute.
 * For international deliveries, the model explicitly communicates DAP (Delivered at Place)
 * terms so buyers know local customs tariffs/VAT (if assessed) are collected by the courier.
 */
export function getDestinationIncotermAdvisory(countryCode?: string | null): DestinationIncotermAdvisory {
  const code = (countryCode || "IN").trim().toUpperCase();

  if (code === "IN") {
    return {
      code: "DOMESTIC",
      title: "Domestic Delivery (India)",
      summary: "Door-to-door delivery across India with complete transit protection.",
      dutiesNotice:
        "Goods and Services Tax (GST) is itemized at checkout per Indian statutory tax rules. No additional customs duties apply.",
      isDutyFreeOrPrecalculated: true,
      requiresCustomerCustomsPayment: false,
      transitInsuranceText: "Complimentary transit insurance covering all transit risks.",
    };
  }

  // Standard international e-commerce delivery: DAP (Delivered at Place)
  return {
    code: "DAP",
    title: "International Air Express (DAP — Delivered at Place)",
    summary:
      "Direct international courier delivery (DHL / FedEx / Aramex) with Indian export clearance and transit insurance.",
    dutiesNotice:
      "Delivered under DAP terms: All international freight and door transit insurance are covered by Knotiq. Destination import tariffs, local customs clearance, and import VAT (if assessed by your local customs authority) are payable by the recipient upon delivery directly to the courier. Knotiq never estimates or bills unverified duty amounts.",
    isDutyFreeOrPrecalculated: false,
    requiresCustomerCustomsPayment: true,
    transitInsuranceText: "Full door-to-door transit cargo insurance included.",
  };
}

export const COMMON_DESTINATION_COUNTRIES = [
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "QA", name: "Qatar", flag: "🇶🇦" },
  { code: "KW", name: "Kuwait", flag: "🇰🇼" },
];

export function resolveCountryCode(input?: string | null): string {
  if (!input) return "IN";
  const trimmed = input.trim().toUpperCase();
  if (trimmed.length === 2) return trimmed;
  const match = COMMON_DESTINATION_COUNTRIES.find(
    (c) => c.name.toUpperCase() === trimmed
  );
  if (match) return match.code;
  if (trimmed.includes("INDIA") || trimmed.includes("BHARAT")) return "IN";
  if (trimmed.includes("UNITED STATES") || trimmed.includes("USA") || trimmed.includes("AMERICA")) return "US";
  if (trimmed.includes("UNITED KINGDOM") || trimmed.includes("UK") || trimmed.includes("ENGLAND") || trimmed.includes("BRITAIN")) return "GB";
  if (trimmed.includes("EMIRATES") || trimmed.includes("DUBAI") || trimmed.includes("UAE")) return "AE";
  if (trimmed.includes("CANADA")) return "CA";
  return "IN";
}

export function resolveIncotermForCountry(countryCode?: string | null): "DOMESTIC" | "DAP" {
  return getDestinationIncotermAdvisory(countryCode).code as "DOMESTIC" | "DAP";
}

