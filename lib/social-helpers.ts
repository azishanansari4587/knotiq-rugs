/* eslint-disable @typescript-eslint/no-explicit-any */

export interface SocialItemConfig {
  enabled: boolean;
  url: string;
}

export type SocialLinksMap = Record<string, SocialItemConfig | string | any>;

export const KNOWN_SOCIAL_PLATFORMS = [
  "instagram",
  "facebook",
  "whatsapp",
  "linkedin",
  "pinterest",
  "tiktok",
  "etsy",
  "snapchat",
  "twitter",
  "youtube",
  "amazon",
  "other",
] as const;

/**
 * Extracts a valid URL for a given platform from either:
 * - Simple format: { instagram: "https://..." }
 * - Object format: { instagram: { enabled: true, url: "https://..." } }
 *
 * Returns null if disabled, empty, or "#".
 */
export function getSocialUrl(socialLinks: any, platform: string): string | null {
  if (!socialLinks || typeof socialLinks !== "object") return null;

  const item = socialLinks[platform];
  if (!item) return null;

  if (typeof item === "string") {
    const trimmed = item.trim();
    return trimmed.length > 0 && trimmed !== "#" ? trimmed : null;
  }

  if (typeof item === "object") {
    if (item.enabled === false) return null;
    const url = typeof item.url === "string" ? item.url.trim() : "";
    return url.length > 0 && url !== "#" ? url : null;
  }

  return null;
}

/**
 * Normalizes any socialLinks (simple key-value or object) into
 * the Admin settings structure: Record<platform, { enabled: boolean, url: string }>
 */
export function normalizeSocialLinksForAdmin(
  rawLinks: any
): Record<string, SocialItemConfig> {
  const normalized: Record<string, SocialItemConfig> = {};

  KNOWN_SOCIAL_PLATFORMS.forEach((platform) => {
    normalized[platform] = { enabled: false, url: "" };
  });

  if (!rawLinks || typeof rawLinks !== "object") {
    return normalized;
  }

  Object.entries(rawLinks).forEach(([key, val]) => {
    if (!val) {
      normalized[key] = { enabled: false, url: "" };
    } else if (typeof val === "string") {
      const url = val.trim();
      normalized[key] = {
        enabled: url.length > 0 && url !== "#",
        url: url === "#" ? "" : url,
      };
    } else if (typeof val === "object") {
      const obj = val as Record<string, any>;
      const url = typeof obj.url === "string" ? obj.url.trim() : "";
      normalized[key] = {
        enabled: Boolean(obj.enabled ?? (url.length > 0 && url !== "#")),
        url: url === "#" ? "" : url,
      };
    }
  });

  return normalized;
}
