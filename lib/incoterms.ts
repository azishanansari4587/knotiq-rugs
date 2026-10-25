/**
 * Knotiq Rugs - B2B International Commercial Terms (Incoterms 2020) Rules
 * 
 * Defines standard responsibilities, freight obligations, insurance allocation,
 * and duties/taxes wording for FOB, CIF, CFR, and DDP export orders from India.
 */

export type IncotermCode = "FOB" | "CIF" | "CFR" | "DDP";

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
