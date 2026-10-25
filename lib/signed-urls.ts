/**
 * Knotiq Rugs - Cryptographically Signed Short-Lived Private File URLs
 * 
 * Protects commercial invoices, pro-forma quotes, tear sheets, payment proofs,
 * and high-res CAD files from unauthorized public access and scraping.
 */

import crypto from "crypto";
import { tradeConfig } from "./tradeConfig";

function getSecretKey(): string {
  return process.env.SESSION_SECRET || "knotiq-rugs-secure-signing-key-production-32-chars-minimum";
}

export interface SignedFilePayload {
  f: string; // File path or identifier
  a: string; // Authorized tradeAccountId
  u?: string; // Optional authorized userId
  exp: number; // Expiration Unix timestamp in seconds
}

export function createSignedFileUrl(params: {
  filePath: string;
  tradeAccountId: string;
  userId?: string;
  expiresInSeconds?: number;
}): { url: string; token: string; expiresAt: Date } {
  const { filePath, tradeAccountId, userId, expiresInSeconds } = params;
  const expiry = expiresInSeconds || tradeConfig.security.signedUrlExpirySeconds || 900;
  const expTimestamp = Math.floor(Date.now() / 1000) + expiry;

  const payload: SignedFilePayload = {
    f: filePath,
    a: tradeAccountId,
    ...(userId ? { u: userId } : {}),
    exp: expTimestamp,
  };

  const payloadString = JSON.stringify(payload);
  const payloadB64 = Buffer.from(payloadString).toString("base64url");

  const secret = getSecretKey();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  const token = `${payloadB64}.${signature}`;
  const url = `/api/trade/secure-file?token=${encodeURIComponent(token)}`;

  return {
    url,
    token,
    expiresAt: new Date(expTimestamp * 1000),
  };
}

export function verifySignedFileToken(token: string): {
  valid: boolean;
  filePath?: string;
  tradeAccountId?: string;
  userId?: string;
  error?: string;
} {
  if (!token || typeof token !== "string") {
    return { valid: false, error: "Missing signed token." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, error: "Malformed signed token." };
  }

  const [payloadB64, signature] = parts;
  const secret = getSecretKey();

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  // Constant-time HMAC comparison
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: "Invalid signature or tampered token." };
  }

  try {
    const payloadString = Buffer.from(payloadB64, "base64url").toString("utf8");
    const payload: SignedFilePayload = JSON.parse(payloadString);

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return { valid: false, error: "Signed URL has expired. Please request a fresh download link." };
    }

    return {
      valid: true,
      filePath: payload.f,
      tradeAccountId: payload.a,
      userId: payload.u,
    };
  } catch {
    return { valid: false, error: "Corrupted token payload." };
  }
}
