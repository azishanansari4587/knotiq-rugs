// Cloudinary fast responsive image delivery helper
// Standardized widths, automatic next-gen format (WebP/AVIF), smart compression, and responsive srcset.

const CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
  process.env.VITE_CLOUDINARY_CLOUD_NAME ||
  "ibqqiajv";

// Standard widths to avoid wasting transformation credits
export const WIDTHS = {
  thumb: 300,
  card: 500,
  detail: 900,
  zoom: 1400,
} as const;

export type ImageWidth = number | (typeof WIDTHS)[keyof typeof WIDTHS];

/**
 * Extracts publicId if a full Cloudinary URL is provided, otherwise returns cleaned publicId
 */
export function extractCleanPublicId(pathOrUrl: string): string {
  if (!pathOrUrl) return "";
  if (!pathOrUrl.includes("res.cloudinary.com")) {
    return pathOrUrl.startsWith("/") ? pathOrUrl.slice(1) : pathOrUrl;
  }
  const parts = pathOrUrl.split("?")[0].split("/upload/");
  if (parts.length < 2) return pathOrUrl;

  const segments = parts[1].split("/");
  const filtered: string[] = [];
  let foundStart = false;

  for (const seg of segments) {
    if (!foundStart) {
      if (/^v\d+$/.test(seg)) {
        foundStart = true;
        continue;
      }
      if (/^(f_|q_|w_|c_|h_|so_|vc_)/.test(seg) || seg.includes(",")) {
        continue;
      }
      foundStart = true;
    }
    filtered.push(seg);
  }

  const full = filtered.join("/");
  // Strip file extension
  const dotIndex = full.lastIndexOf(".");
  return dotIndex !== -1 ? full.substring(0, dotIndex) : full;
}

/**
 * Generate optimized Cloudinary URL with auto-format, auto-quality, and dimensional limit
 */
export function cldUrl(publicIdOrUrl: string, width: ImageWidth = WIDTHS.card): string {
  if (!publicIdOrUrl) return "/placeholder.jpg";
  const publicId = extractCleanPublicId(publicIdOrUrl);
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,c_limit,w_${width}/${publicId}`;
}

/**
 * Generate responsive srcset string for <img> tags
 */
export function cldSrcSet(
  publicIdOrUrl: string,
  widths: readonly number[] = [300, 500, 900, 1400]
): string {
  if (!publicIdOrUrl) return "";
  return widths.map((w) => `${cldUrl(publicIdOrUrl, w)} ${w}w`).join(", ");
}
