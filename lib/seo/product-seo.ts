import { SITE_URL } from "@/lib/seo";
import { normalizeAvailableShapes, getVariantsForShape } from "@/lib/rug-sizes";

/**
 * Interface representing extended product SEO & catalog fields
 */
export interface ExternalListingItem {
  platform: "etsy" | "amazon" | "noon" | "other" | string;
  url: string;
  externalId?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ShippingReturnsDetails {
  handlingDays?: number;
  shippingDays?: number;
  shipsTo?: string[];
  freeShipping?: boolean;
  returnWindowDays?: number;
  returnFees?: string;
  returnPolicyText?: string;
}

export interface ProductSpecItem {
  name?: string | null;
  value?: string | null;
}

export interface ProductVariantItem {
  size?: string | null;
  [key: string]: unknown;
}

export interface ProductImageItem {
  url?: string | null;
  altText?: string | null;
  isPrimary?: boolean | null;
  [key: string]: unknown;
}

export interface ProductSeoRecord {
  id?: string | number;
  name?: string | null;
  title?: string | null;
  metaTitle?: string | null;
  metaDesc?: string | null;
  description?: string | null;
  shortDesc?: string | null;
  material?: string | null;
  construction?: string | null;
  pileHeight?: string | null;
  backing?: string | null;
  kpsi?: string | null;
  tags?: unknown;
  faq?: unknown;
  shippingReturnsDetails?: unknown;
  externalListings?: unknown;
  variants?: ProductVariantItem[];
  images?: Array<string | ProductImageItem>;
  specs?: ProductSpecItem[];
  basePrice?: number | string | { toString(): string } | null;
  category?: {
    name?: string | null;
    slug?: string | null;
  } | null;
  collection?: {
    name?: string | null;
    slug?: string | null;
  } | null;
  [key: string]: unknown;
}

/**
 * Truncates text at a word boundary without cutting words in half.
 * Keeps text <= maxLength.
 */
export function truncateAtWordBoundary(text: string, maxLength: number): string {
  if (!text) return "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;

  // Find last space within the budget
  const slice = cleaned.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");

  if (lastSpace > 0) {
    return slice.slice(0, lastSpace).replace(/[.,;:!?]+$/, "").trim();
  }

  // Fallback if no space found (e.g. single long word)
  return slice.trim();
}

/**
 * Extracts first sentence from rich text or plain description
 */
export function extractFirstSentence(text?: string | null): string {
  if (!text) return "";
  // Strip simple HTML tags if present
  const plain = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const match = plain.match(/^([^.!?]+[.!?])/);
  if (match && match[1]) {
    return match[1].trim();
  }
  return plain;
}

/**
 * Extracts and normalizes material, construction, pile height, and backing
 * looking at both dedicated product fields and relation specs.
 */
export function resolveProductSpecs(product?: ProductSeoRecord | null) {
  const specs = Array.isArray(product?.specs) ? product.specs : [];

  const findSpec = (pattern: RegExp) =>
    specs.find((s) => pattern.test(s?.name || ""))?.value;

  const material =
    product?.material ||
    findSpec(/material/i) ||
    "100% New Zealand Wool";

  const construction =
    product?.construction ||
    findSpec(/construction|technique|weave/i) ||
    product?.category?.name?.replace(/ Rugs?$/i, "") ||
    "Hand-Knotted";

  const pileHeight =
    product?.pileHeight ||
    findSpec(/pile\s*height|thickness/i) ||
    null;

  const backing =
    product?.backing ||
    findSpec(/backing/i) ||
    null;

  const kpsi =
    product?.kpsi ||
    findSpec(/kpsi|knots?\s*(?:per)?\s*(?:sq|square)?\s*(?:in|inch)?/i) ||
    null;

  return {
    material: material.trim(),
    construction: construction.trim(),
    pileHeight: pileHeight ? String(pileHeight).trim() : null,
    backing: backing ? String(backing).trim() : null,
    kpsi: kpsi ? String(kpsi).trim() : null,
  };
}

/**
 * Fallback Meta Title:
 * Format: `${title} | ${construction} ${material short} Rug | Knotiq Rugs`
 * Must be <= 60 characters and truncated at a word boundary if too long.
 */
export function generateProductMetaTitle(product: ProductSeoRecord): string {
  if (product.metaTitle && product.metaTitle.trim().length > 0) {
    return truncateAtWordBoundary(product.metaTitle.trim(), 60);
  }

  const title = (product.name || product.title || "Luxury Carpet").trim();
  const { construction, material } = resolveProductSpecs(product);

  // Shorten material for title (e.g. "100% New Zealand Wool" -> "Wool")
  const shortMaterial = material
    .replace(/100%\s*/i, "")
    .replace(/New Zealand\s*/i, "")
    .replace(/Pure\s*/i, "")
    .trim() || "Wool";

  const brand = "Knotiq Rugs";
  const fullCandidate = `${title} | ${construction} ${shortMaterial} Rug | ${brand}`;

  if (fullCandidate.length <= 60) {
    return fullCandidate;
  }

  // Try shorter descriptor
  const shortCandidate = `${title} | ${construction} Rug | ${brand}`;
  if (shortCandidate.length <= 60) {
    return shortCandidate;
  }

  // Otherwise truncate title portion cleanly
  const maxTitleLen = 60 - ` | ${brand}`.length;
  const truncatedTitle = truncateAtWordBoundary(title, maxTitleLen);
  return `${truncatedTitle} | ${brand}`;
}

/**
 * Fallback Meta Description:
 * Format: `${shortDescription or first sentence of description}. ${construction} ${material}, made in Bhadohi, India. Custom sizes, worldwide delivery.`
 * Must be <= 155 characters and truncated at a word boundary.
 */
export function generateProductMetaDescription(product: ProductSeoRecord): string {
  if (product.metaDesc && product.metaDesc.trim().length > 0) {
    return truncateAtWordBoundary(product.metaDesc.trim(), 155);
  }

  const { construction, material } = resolveProductSpecs(product);
  const firstSentence =
    product.shortDesc?.trim() ||
    extractFirstSentence(product.description) ||
    "Authentic luxury handcrafted carpet";

  const cleanFirstSentence = firstSentence.replace(/[.]+$/, "");
  const baseSuffix = `${construction} ${material}, made in Bhadohi, India. Custom sizes, worldwide delivery.`;

  const combined = `${cleanFirstSentence}. ${baseSuffix}`;
  if (combined.length <= 155) {
    return combined;
  }

  // If too long, truncate first sentence or compact suffix
  const compactSuffix = `${construction} ${material}, handmade in India. Custom sizes & worldwide shipping.`;
  const combinedCompact = `${cleanFirstSentence}. ${compactSuffix}`;
  if (combinedCompact.length <= 155) {
    return combinedCompact;
  }

  return truncateAtWordBoundary(combined, 155);
}

/**
 * Fallback Image Alt:
 * Format: `${title} - ${construction} ${material} rug${isPrimary ? '' : ' - view ' + n}`
 */
export function generateProductImageAlt(
  product: ProductSeoRecord,
  index: number = 0,
  isPrimary: boolean = false,
  existingAlt?: string | null
): string {
  if (existingAlt && existingAlt.trim().length > 3 && !existingAlt.toLowerCase().startsWith("thumbnail")) {
    return existingAlt.trim();
  }

  const title = (product.name || product.title || "Knotiq").trim();
  const { construction, material } = resolveProductSpecs(product);
  const viewSuffix = isPrimary ? "" : ` - view ${index + 1}`;

  return `${title} - ${construction} ${material} rug${viewSuffix}`;
}

/**
 * Parse JSON array helper with type safety
 */
export function parseJsonArray<T>(val: unknown, fallback: T[] = []): T[] {
  if (!val) return fallback;
  if (Array.isArray(val)) return val as T[];
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

/**
 * Parse JSON object helper with type safety
 */
export function parseJsonObject<T>(val: unknown, fallback: T): T {
  if (!val) return fallback;
  if (typeof val === "object" && !Array.isArray(val)) return val as T;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as T) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export const LEGACY_PRODUCT_SLUGS: Record<string, string> = {
  "hearth-sage-traditional-rug": "sylvan-sage-medallion-rug",
};

/**
 * Builds standard, compliant JSON-LD graph for a product page.
 * Includes Product, BreadcrumbList, and optional FAQPage.
 */
export function buildProductJsonLd(product: ProductSeoRecord, slug: string) {
  const cleanSlug = slug.trim();
  const productUrl = `${SITE_URL}/product/${cleanSlug}`;
  const specs = resolveProductSpecs(product);

  const images: string[] = Array.isArray(product.images)
    ? product.images
        .map((img) => (typeof img === "string" ? img : img?.url))
        .filter((url): url is string => Boolean(url))
        .map((url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`))
    : [];

  const externalListings = parseJsonArray<ExternalListingItem>(product.externalListings, []);
  const sameAsUrls = externalListings.map((l) => l.url).filter((u) => typeof u === "string" && u.startsWith("http"));

  const shippingDetails = parseJsonObject<ShippingReturnsDetails>(product.shippingReturnsDetails, {
    handlingDays: 2,
    shippingDays: 6,
    shipsTo: ["IN", "AE", "US", "GB", "CA", "AU"],
    freeShipping: true,
    returnWindowDays: 7,
  });

  const faqItems = parseJsonArray<FaqItem>(product.faq, []);

  const additionalProperties: Array<Record<string, unknown>> = [
    {
      "@type": "PropertyValue",
      name: "Construction",
      value: specs.construction,
    },
  ];

  if (specs.pileHeight) {
    additionalProperties.push({
      "@type": "PropertyValue",
      name: "Pile Height",
      value: specs.pileHeight,
    });
  }

  if (specs.backing) {
    additionalProperties.push({
      "@type": "PropertyValue",
      name: "Backing",
      value: specs.backing,
    });
  }

  // Available standard sizes & custom size additionalProperty
  const shapes = normalizeAvailableShapes(product.availableShapes);
  const sizeDescriptions = shapes.map((shape) => {
    const vars = getVariantsForShape(shape);
    const varList = vars.map((v) => `${v.size_ft} ft (${v.size_cm} cm)`).join(", ");
    return `${shape}: ${varList}`;
  });
  sizeDescriptions.push("Custom sizes available");

  additionalProperties.push({
    "@type": "PropertyValue",
    name: "Available sizes",
    value: sizeDescriptions.join("; "),
  });

  const basePrice = Number(product.basePrice?.toString?.() ?? product.basePrice) || 0;

  const productGraph: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name || product.title,
    image: images.length > 0 ? images : [`${SITE_URL}/og-image.jpg`],
    description: product.description || product.shortDesc || generateProductMetaDescription(product),
    sku: String(product.id),
    mpn: String(product.id),
    brand: {
      "@type": "Brand",
      name: "Knotiq Rugs",
    },
    material: specs.material,
    countryOfOrigin: "IN",
    additionalProperty: additionalProperties,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: basePrice,
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: "Knotiq Rugs",
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: shippingDetails.returnWindowDays || 7,
        returnFees: "https://schema.org/ReturnShippingFees",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: shippingDetails.freeShipping === false ? "500" : "0",
          currency: "INR",
        },
        shippingDestination: (shippingDetails.shipsTo && shippingDetails.shipsTo.length > 0
          ? shippingDetails.shipsTo
          : ["IN", "AE", "US", "GB"]
        ).map((code: string) => ({
          "@type": "DefinedRegion",
          addressCountry: code,
        })),
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: shippingDetails.handlingDays || 1,
            maxValue: (shippingDetails.handlingDays || 1) + 2,
            unitCode: "d",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: shippingDetails.shippingDays || 5,
            maxValue: (shippingDetails.shippingDays || 5) + 3,
            unitCode: "d",
          },
        },
      },
    },
  };

  if (sameAsUrls.length > 0) {
    productGraph.sameAs = sameAsUrls;
  }

  const breadcrumbsGraph: Record<string, unknown> = {
    "@type": "BreadcrumbList",
    "@id": `${productUrl}#breadcrumbs`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Rugs",
        item: `${SITE_URL}/rugs`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.category?.name || "Handcrafted Rugs",
        item: `${SITE_URL}/${product.category?.slug ? `category/${product.category.slug}` : "rugs"}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: productUrl,
      },
    ],
  };

  const graphList: Array<Record<string, unknown>> = [productGraph, breadcrumbsGraph];

  if (faqItems.length > 0) {
    const faqGraph: Record<string, unknown> = {
      "@type": "FAQPage",
      "@id": `${productUrl}#faq`,
      mainEntity: faqItems.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    };
    graphList.push(faqGraph);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graphList,
  };
}
