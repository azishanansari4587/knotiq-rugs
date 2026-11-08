                                                    export interface ExternalLink {
  platform: string;
  url: string;
  label: string;
  enabled: boolean;
  category: "social" | "marketplace";
}

export const SITE_LINKS: Record<string, ExternalLink> = {
  // --- Social Profiles ---
  instagram: {
    platform: "instagram",
    url: "https://instagram.com/knotiqrugs",
    label: "Instagram",
    enabled: true,
    category: "social",
  },
  facebook: {
    platform: "facebook",
    url: "https://facebook.com/knotiqrugs",
    label: "Facebook",
    enabled: true,
    category: "social",
  },
  linkedin: {
    platform: "linkedin",
    url: "https://linkedin.com/company/knotiq-rugs",
    label: "LinkedIn",
    enabled: true,
    category: "social",
  },
  pinterest: {
    platform: "pinterest",
    url: "https://pinterest.com/knotiqrugs",
    label: "Pinterest",
    enabled: true,
    category: "social",
  },
  tiktok: {
    platform: "tiktok",
    url: "https://tiktok.com/@knotiqrugs",
    label: "TikTok",
    enabled: true,
    category: "social",
  },
  whatsapp: {
    platform: "whatsapp",
    url: "https://wa.me/971544829117",
    label: "WhatsApp Chat",
    enabled: true,
    category: "social",
  },
  whatsappChannel: {
    platform: "whatsappChannel",
    url: "",
    label: "WhatsApp Channel",
    enabled: false,
    category: "social",
  },
  twitter: {
    platform: "twitter",
    url: "",
    label: "X (Twitter)",
    enabled: false,
    category: "social",
  },
  threads: {
    platform: "threads",
    url: "",
    label: "Threads",
    enabled: false,
    category: "social",
  },
  youtube: {
    platform: "youtube",
    url: "",
    label: "YouTube",
    enabled: false,
    category: "social",
  },
  snapchat: {
    platform: "snapchat",
    url: "",
    label: "Snapchat",
    enabled: false,
    category: "social",
  },

  // --- Marketplaces ---
  etsy: {
    platform: "etsy",
    url: "",
    label: "Etsy",
    enabled: false,
    category: "marketplace",
  },
  amazon: {
    platform: "amazon",
    url: "",
    label: "Amazon",
    enabled: false,
    category: "marketplace",
  },
  noon: {
    platform: "noon",
    url: "",
    label: "Noon",
    enabled: false,
    category: "marketplace",
  },
};

/**
 * Returns all enabled social profiles
 */
export function getActiveSocialLinks(): ExternalLink[] {
  return Object.values(SITE_LINKS).filter(
    (l) => l.enabled && l.category === "social" && Boolean(l.url)
  );
}

/**
 * Returns all enabled marketplace stores
 */
export function getActiveMarketplaceLinks(): ExternalLink[] {
  return Object.values(SITE_LINKS).filter(
    (l) => l.enabled && l.category === "marketplace" && Boolean(l.url)
  );
}

/**
 * Returns external profile URLs for Organization JSON-LD sameAs
 * (Excludes direct chat links like wa.me)
 */
export function getSameAsUrls(): string[] {
  return getActiveSocialLinks()
    .filter((l) => l.platform !== "whatsapp" && !l.url.includes("wa.me"))
    .map((l) => l.url);
}

/**
 * Look up a marketplace or social link by platform key
 */
export function getSiteLink(platform: string): ExternalLink | undefined {
  return SITE_LINKS[platform.toLowerCase()];
}
