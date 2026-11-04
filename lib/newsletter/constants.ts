import { COMPANY_FACTS } from "@/lib/company-facts";

export const CONSENT_TEXT_VERSION = "v1.0-2026";

export const DEFAULT_INTERESTS = [
  "new_arrivals",
  "collections",
  "blog_guides",
  "care_tips",
  "trade_offers",
  "sale_offers",
] as const;

export type NewsletterInterest = typeof DEFAULT_INTERESTS[number];

export const INTEREST_LABELS: Record<NewsletterInterest, { en: string; ar: string; desc: string }> = {
  new_arrivals: {
    en: "New Loom Releases",
    ar: "إصدارات الأنوال الجديدة",
    desc: "First look at fresh one-of-a-kind carpets straight off the loom.",
  },
  collections: {
    en: "Seasonal Lookbooks",
    ar: "كتالوجات المواسم",
    desc: "Curated architectural styling guides and editorial lookbooks.",
  },
  blog_guides: {
    en: "Craft & Design Journal",
    ar: "مجلة الحرف والتصميم",
    desc: "In-depth articles on knotting techniques, heritage wool, and interior scale.",
  },
  care_tips: {
    en: "Preservation & Care Tips",
    ar: "نصائح العناية والحفظ",
    desc: "Expert guidance for stain removal, seasonal cleaning, and heirloom protection.",
  },
  trade_offers: {
    en: "Atelier & Trade Previews",
    ar: "معاينات الورشة والمصممين",
    desc: "Hospitality specs, bespoke looms, and trade program insights.",
  },
  sale_offers: {
    en: "Private Archive Releases",
    ar: "إصدارات الأرشيف الخاصة",
    desc: "Exclusive private sales and retired showroom sample announcements.",
  },
};

export const NEWSLETTER_FREQUENCIES = ["WEEKLY", "BIWEEKLY", "MONTHLY"] as const;

export const NEWSLETTER_BRAND = {
  bg: "#FAF7F2",
  surface: "#F2ECE2",
  surfaceRaised: "#FFFFFF",
  ink: "#1F1B16",
  inkMuted: "#5F574D",
  line: "#E2D9CB",
  lineStrong: "#C4B9A7",
  navy: "#1B2A41",
  gold: "#A88A4E",
  terracotta: "#B5573A",
  success: "#2C6E49",
  whatsapp: "#25D366",
} as const;

export const TYPO_EMAIL_MAP: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmai.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmaill.com": "hotmail.com",
  "outloo.com": "outlook.com",
  "outlok.com": "outlook.com",
  "iclud.com": "icloud.com",
};

/**
 * Suggests a corrected email address if a common domain typo is detected.
 */
export function checkEmailTypoSuggestion(email: string): string | null {
  const parts = email.toLowerCase().trim().split("@");
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  const correctedDomain = TYPO_EMAIL_MAP[domain];
  if (correctedDomain) {
    return `${local}@${correctedDomain}`;
  }
  return null;
}

export const ATELIER_PHYSICAL_ADDRESS = COMPANY_FACTS.identity.workshopAddress.fullText;
export const CONCIERGE_PHONE = COMPANY_FACTS.identity.supportPhone;
export const SUPPORT_EMAIL = COMPANY_FACTS.identity.supportEmail;
export const SENDER_EMAIL =
  process.env.NEWSLETTER_FROM_EMAIL ||
  process.env.SMTP_USER ||
  "info@knotiqrugs.com";
export const SENDER_NAME =
  process.env.NEWSLETTER_FROM_NAME ||
  "Knotiq Rugs Atelier";
export const SENDING_DOMAIN =
  process.env.NEWSLETTER_SENDING_DOMAIN || "knotiqrugs.com";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://knotiqrugs.com";
export const SUPPORT_WHATSAPP = "+971 544829117";
export const GENERIC_SUCCESS_MESSAGE = "If this email address is valid, you will receive a verification link shortly to confirm your subscription.";

export const CONFIRMED_PHYSICAL_ADDRESS = {
  cityState: "Devpurwa, Bhadohi-Mirzapur 231001, UP, India",
  fullText: ATELIER_PHYSICAL_ADDRESS,
};

