import crypto from "crypto";

const DEFAULT_SECRET = process.env.NEWSLETTER_SIGNING_SECRET || process.env.NEXTAUTH_SECRET || "knotiq-atelier-newsletter-secure-salt-v1";

export type TokenType = "CONFIRM" | "PREFS" | "UNSUB" | "DATA";

export interface TokenPayload {
  email: string;
  type: TokenType;
  subscriberId?: string;
  expiresAt: number; // Unix timestamp in ms
}

/**
 * Generates a URL-safe, tamper-proof signed token with purpose and expiration.
 */
export function generateNewsletterToken(
  email: string,
  type: TokenType,
  subscriberId?: string,
  expiresInDays: number = 7
): string {
  const normalizedEmail = email.toLowerCase().trim();
  const expiresAt = Date.now() + expiresInDays * 24 * 60 * 60 * 1000;
  const payload: TokenPayload = {
    email: normalizedEmail,
    type,
    subscriberId,
    expiresAt,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const hmac = crypto
    .createHmac("sha256", DEFAULT_SECRET)
    .update(`${type}:${normalizedEmail}:${expiresAt}:${subscriberId || ""}`)
    .digest("base64url");

  return `${payloadBase64}.${hmac}`;
}

export interface VerifyTokenResult {
  valid: boolean;
  expired: boolean;
  payload?: TokenPayload;
  error?: string;
}

/**
 * Validates a signed newsletter token, checking signature and expiration.
 */
export function verifyNewsletterToken(token: string, expectedType?: TokenType): VerifyTokenResult {
  try {
    if (!token || !token.includes(".")) {
      return { valid: false, expired: false, error: "Malformed token" };
    }

    const [payloadBase64, signature] = token.split(".");
    if (!payloadBase64 || !signature) {
      return { valid: false, expired: false, error: "Invalid token structure" };
    }

    const jsonString = Buffer.from(payloadBase64, "base64url").toString("utf8");
    const payload: TokenPayload = JSON.parse(jsonString);

    if (expectedType && payload.type !== expectedType) {
      return { valid: false, expired: false, error: "Token purpose mismatch" };
    }

    const expectedHmac = crypto
      .createHmac("sha256", DEFAULT_SECRET)
      .update(`${payload.type}:${payload.email}:${payload.expiresAt}:${payload.subscriberId || ""}`)
      .digest("base64url");

    // Timing safe comparison to prevent side-channel timing attacks
    const sigBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedHmac);

    if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
      return { valid: false, expired: false, error: "Invalid signature" };
    }

    if (Date.now() > payload.expiresAt) {
      return { valid: false, expired: true, payload, error: "Token has expired" };
    }

    return { valid: true, expired: false, payload };
  } catch {
    return { valid: false, expired: false, error: "Failed to parse token" };
  }
}

/**
 * Creates an irreversible SHA-256 hash for privacy-preserving storage (IP, User-Agent, Erasure records).
 */
export function hashForPrivacy(input?: string | null): string {
  if (!input) return "";
  return crypto.createHash("sha256").update(input.trim()).digest("hex");
}

export const hashIpOrUserAgent = hashForPrivacy;

