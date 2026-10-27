/**
 * Knotiq Rugs - Safe Redirect Validator
 * Prevents Open Redirect Vulnerabilities by strictly enforcing relative local paths.
 */
export function getSafeRedirectUrl(url: string | null | undefined, fallback = "/"): string {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();

  // Reject empty or purely whitespace
  if (!trimmed) return fallback;

  // Must begin with a single slash (not protocol-relative // or backslash /\)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  // Reject dangerous URI schemes (javascript:, data:, vbscript:, http:, https:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return fallback;
  }

  // Reject newlines or carriage returns that could facilitate HTTP header injection
  if (/[\r\n]/.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}
