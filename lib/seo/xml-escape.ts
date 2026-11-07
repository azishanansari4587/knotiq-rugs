/**
 * Escapes XML-sensitive entities (&, <, >, ", ') in accordance with the
 * W3C Sitemap 0.9 / RFC 3023 specification.
 * Prevents "EntityRef: expecting ';'" XML parser crashes when URLs or image paths
 * include query parameters (e.g. Unsplash, Cloudinary transformations like ?auto=format&fit=crop&w=800).
 */
export function escapeXmlUrl(str: string): string {
  if (!str || typeof str !== "string") return "";
  return str
    .trim()
    .replace(/ /g, "%20")
    // Escape & only if it's not already part of a valid XML entity reference
    .replace(/&(?!(?:amp|lt|gt|quot|apos);)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

