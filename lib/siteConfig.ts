/**
 * Knotiq Rugs - Central Site Configuration
 * 
 * Manufacturing: Bhadohi, Uttar Pradesh, India
 * Concierge & Showroom: Dubai, UAE
 * Shipping: Worldwide
 * 
 * HARD RULE: Never invent facts. Real data only. Where data is missing,
 * leave clear TODO flags and empty defaults so components render only
 * when authentic data exists.
 */

export interface HomeTrialConfig {
  enabled: boolean;
  regions: string[]; // e.g. ["Dubai", "Abu Dhabi"] when verified
}

export interface ReviewItem {
  id: string;
  author: string;
  location?: string;
  rating: number;
  text: string;
  date?: string;
  verified?: boolean;
}

export interface CertificationBadge {
  id: string;
  name: string;
  imageUrl?: string;
  description: string;
  badgeUrl?: string;
}

export interface PastProject {
  id: string;
  title: string;
  category: string;
  location: string;
  imageUrl: string;
  description?: string;
}

export interface ContactConfig {
  phone: string; // Verified concierge phone
  email: string; // Verified official contact email
  whatsappNumber: string; // Clean digits for wa.me
  whatsappDisplay: string;
  factoryAddress: {
    city: string;
    state: string;
    country: string;
    fullAddress?: string; // TODO: Full factory postal address pending owner input
  };
  conciergeAddress: {
    city: string;
    country: string;
    fullAddress?: string; // TODO: Dubai concierge lounge address pending owner input
  };
  hours?: string; // TODO: Operating hours pending owner input
}

export interface ShippingPolicyConfig {
  freeShippingEnabled: boolean;
  freeShippingConditions: string;
  excludedRegions: string[]; // TODO: Excluded territories pending owner input
  minOrderAmount?: number; // TODO: Min order threshold if applicable
  couriers: string[];
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  catalogDownloadUrl: string | null; // TODO: Owner to supply final catalog PDF URL
  homeTrial: HomeTrialConfig;
  reviews: ReviewItem[]; // TODO: Real customer reviews pending owner submission
  certifications: CertificationBadge[]; // TODO: GoodWeave / Craft Mark certification docs pending owner confirmation
  pastProjects: PastProject[]; // TODO: Past hospitality & private residence projects pending owner submission
  contact: ContactConfig;
  shippingPolicy: ShippingPolicyConfig;
}

export const siteConfig: SiteConfig = {
  name: "Knotiq Rugs",
  tagline: "Luxury Handmade Rugs Crafted in Bhadohi, Curated in Dubai",
  description:
    "Makers of bespoke hand-knotted, hand-tufted, and hand-loomed rugs. Handcrafted by master artisans in Bhadohi, India; concierge in Dubai; delivering worldwide.",
  url: "https://www.knotiqrugs.com",

  // Task 8: Catalog download link (null by default until verified PDF provided by owner)
  // TODO: OWNER INPUT - Provide public URL for latest PDF catalog download
  catalogDownloadUrl: null,

  // Task 4: Home trial coverage
  // TODO: OWNER INPUT - Enable and specify exact eligible cities/regions (e.g. Dubai, Abu Dhabi, Delhi NCR)
  homeTrial: {
    enabled: false,
    regions: [],
  },

  // Task 5: Reviews / Testimonials
  // TODO: OWNER INPUT - Add verified client testimonials (only authentic client feedback allowed)
  reviews: [],

  // Task 5: Certifications
  // TODO: OWNER INPUT - Confirm active certifications (e.g., GoodWeave, ISO, Silk Mark) with license numbers
  certifications: [],

  // Task 5: Past Projects Showcase
  // TODO: OWNER INPUT - Add authentic bespoke architectural / residential projects
  pastProjects: [],

  // Task 5: Contact details (only real verified facts)
  contact: {
    phone: "+971 58 254 9695",
    email: "concierge@knotiqrugs.com", // TODO: OWNER INPUT - Confirm primary public inquiry mailbox
    whatsappNumber: "971582549695",
    whatsappDisplay: "+971 58 254 9695",
    factoryAddress: {
      city: "Bhadohi",
      state: "Uttar Pradesh",
      country: "India",
      // TODO: OWNER INPUT - Street/Industrial area name in Bhadohi
    },
    conciergeAddress: {
      city: "Dubai",
      country: "United Arab Emirates",
      // TODO: OWNER INPUT - Showroom / Concierge suite address in Dubai
    },
    // TODO: OWNER INPUT - Concierge operating hours (e.g. Mon-Sat 9am-7pm GST)
    hours: undefined,
  },

  // Task 10: Free Shipping Terms & Conditions
  shippingPolicy: {
    freeShippingEnabled: true,
    freeShippingConditions:
      "Complimentary insured worldwide courier delivery via DHL Express and FedEx. All rugs are packaged in heavy-duty weatherproof protective sleeves.",
    // TODO: OWNER INPUT - Clarify if any countries are excluded or subject to remote area surcharges
    excludedRegions: [],
    // TODO: OWNER INPUT - Clarify if custom oversized rugs (>12x15 ft) have freight terms
    minOrderAmount: undefined,
    couriers: ["DHL Express", "FedEx International Priority"],
  },
};
