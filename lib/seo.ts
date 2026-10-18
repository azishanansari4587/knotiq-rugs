/**
 * SEO helper functions to enforce strict metadata standards across Knotiq Rugs:
 * - Title: 50-60 characters, Format: Primary keyword | Detail | Knotiq Rugs
 * - Description: 140-160 characters
 */

export function buildSeoTitle(primary: string, detail: string = "Luxury Carpets"): string {
  const brand = "Knotiq Rugs";
  let p = primary.trim();
  let d = detail.trim();

  // Try standard combination
  let candidate = `${p} | ${d} | ${brand}`;
  if (candidate.length >= 50 && candidate.length <= 60) {
    return candidate;
  }

  // If too short, choose natural high-end phrasing
  if (candidate.length < 50) {
    const naturalPaddings = [
      "Luxury Handcrafted Rugs",
      "Handcrafted Area Rugs",
      "Artisan Handwoven Carpets",
      "Hand-Knotted Wool Carpets",
      "Bespoke Designer Carpets",
    ];
    for (const pad of naturalPaddings) {
      const trial = `${p} | ${pad} | ${brand}`;
      if (trial.length >= 50 && trial.length <= 60) {
        return trial;
      }
    }
    // If still short, try expanding primary
    const trialWithCollection = `${p} Collection | Luxury Carpets | ${brand}`;
    if (trialWithCollection.length >= 50 && trialWithCollection.length <= 60) {
      return trialWithCollection;
    }
  }

  // If too long, trim detail or primary cleanly
  if (candidate.length > 60) {
    const availableDetail = 60 - p.length - brand.length - 6;
    if (availableDetail >= 8) {
      d = d.slice(0, availableDetail).trim();
      candidate = `${p} | ${d} | ${brand}`;
    } else {
      const targetPLen = 60 - "Luxury Rugs".length - brand.length - 6;
      p = p.slice(0, targetPLen).trim();
      candidate = `${p} | Luxury Rugs | ${brand}`;
    }
  }

  // Final length sanity bounds
  if (candidate.length > 60) {
    candidate = candidate.slice(0, 60 - brand.length - 3).trim() + " | " + brand;
  }
  while (candidate.length < 50) {
    candidate = candidate.replace(" | Knotiq Rugs", " Collection | Knotiq Rugs");
    if (candidate.length > 60) break;
  }
  if (candidate.length > 60) {
    candidate = candidate.slice(0, 46).trim() + " | " + brand;
  }

  return candidate;
}

import { siteConfig } from "@/lib/siteConfig";

export function buildSeoDescription(
  text?: string | null,
  defaultContext?: string
): string {
  let clean = (text || "").replace(/\s+/g, " ").trim();

  // Only mention home trial if explicitly verified and enabled by owner
  if (siteConfig.homeTrial.enabled && siteConfig.homeTrial.regions.length > 0) {
    const trialText = `Book a home trial in ${siteConfig.homeTrial.regions.join(", ")}.`;
    if (!clean.toLowerCase().includes("home trial")) {
      clean = `${clean} ${trialText}`.trim();
    }
  } else {
    // Strip unverified "book a free home trial" if present in input text
    clean = clean.replace(/book a free home trial\.?/gi, "").trim();
  }

  const fallbackContext =
    defaultContext ||
    "Handcrafted with fine wool and silk blends by master weavers in Bhadohi. Worldwide insured delivery.";

  if (clean.length >= 140 && clean.length <= 160) {
    return clean;
  }
  if (clean.length > 160) {
    return clean.slice(0, 157).trim() + "...";
  }
  clean = `${clean} ${fallbackContext}`.replace(/\s+/g, " ").trim();
  if (clean.length >= 140 && clean.length <= 160) {
    return clean;
  }
  if (clean.length > 160) {
    return clean.slice(0, 157).trim() + "...";
  }
  while (clean.length < 140) {
    clean += " Bespoke sizing available.";
  }
  if (clean.length > 160) {
    return clean.slice(0, 157).trim() + "...";
  }
  return clean;
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.knotiqrugs.com";

export function getCanonicalUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath === "/" || cleanPath === "") return SITE_URL;
  return `${SITE_URL}${cleanPath}`;
}

