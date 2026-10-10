/**
 * Knotiq Rugs - Input Sanitization & XSS Prevention Utilities
 * Ensures all user-supplied data is cleaned before storage, display, or email embedding.
 */

/**
 * Escapes characters that have special meaning in HTML to prevent XSS and HTML injection.
 */
export function escapeHtml(str: unknown): string {
  if (typeof str !== "string") {
    if (str === null || str === undefined) return "";
    return String(str);
  }

  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Strips script tags, HTML tags, and dangerous control characters from user text input.
 */
export function sanitizeText(input: unknown, maxLength = 5000): string {
  if (typeof input !== "string") {
    if (input === null || input === undefined) return "";
    input = String(input);
  }

  let text = (input as string)
    // Remove null bytes and control chars (except newline and carriage return)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    // Strip HTML tags
    .replace(/<[^>]*>/g, "")
    // Normalize unicode spaces
    .trim();

  if (text.length > maxLength) {
    text = text.substring(0, maxLength);
  }

  return text;
}

/**
 * Normalizes and validates an email address.
 */
export function sanitizeEmail(email: unknown): string {
  if (typeof email !== "string") return "";
  const cleaned = email.trim().toLowerCase();
  // Basic validation check
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(cleaned) ? cleaned : "";
}

/**
 * Sanitizes phone numbers by removing characters other than +, numbers, spaces, and hyphens.
 */
export function sanitizePhone(phone: unknown): string {
  if (typeof phone !== "string") return "";
  return phone.replace(/[^\d+()\s-]/g, "").trim().substring(0, 30);
}
