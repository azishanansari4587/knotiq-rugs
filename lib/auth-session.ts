/**
 * Knotiq Rugs - Cryptographically Secure Session & Role Management
 * Uses HMAC-SHA256 with Web Crypto API (supported in Node.js 18+, Edge Runtime, and browser environments).
 */

import { cookies } from "next/headers";

export interface SessionPayload {
  userId: string;
  role: "ADMIN" | "CUSTOMER";
  exp: number; // Unix timestamp in seconds
}

export const SESSION_COOKIE_NAME = "auth_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 Days

// Fallback secret for development if SESSION_SECRET is not configured
function getSecretKey(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.warn("⚠️ [SECURITY WARNING]: SESSION_SECRET is not defined in environment variables! Using fallback secret.");
    }
    return "knotiq-rugs-production-super-secret-crypto-key-2026";
  }
  return secret;
}

// Helpers for base64url encoding/decoding without external dependencies
function base64UrlEncode(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getCryptoKey(): Promise<CryptoKey> {
  const secret = getSecretKey();
  const encoder = new TextEncoder();
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Creates a signed JWT-like session token: header.payload.signature
 */
export async function createSessionToken(userId: string, role: "ADMIN" | "CUSTOMER"): Promise<string> {
  const key = await getCryptoKey();
  const encoder = new TextEncoder();

  const payload: SessionPayload = {
    userId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };

  const payloadString = JSON.stringify(payload);
  const encodedPayload = base64UrlEncode(encoder.encode(payloadString));

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(encodedPayload)
  );
  const encodedSignature = base64UrlEncode(signatureBuffer);

  return `${encodedPayload}.${encodedSignature}`;
}

/**
 * Verifies the authenticity and expiration of a session token.
 */
export async function verifySessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSignature] = parts;

  try {
    const key = await getCryptoKey();
    const encoder = new TextEncoder();
    const signatureBytes = base64UrlDecode(encodedSignature);

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as unknown as BufferSource,
      encoder.encode(encodedPayload)
    );

    if (!isValid) return null;

    const payloadBytes = base64UrlDecode(encodedPayload);
    const decoder = new TextDecoder();
    const payloadJson = decoder.decode(payloadBytes);
    const payload = JSON.parse(payloadJson) as SessionPayload;

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) {
      return null;
    }

    return payload;
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}

/**
 * Sets cryptographically signed session cookie in Next.js Server Actions / Route Handlers.
 */
export async function setSessionCookie(userId: string, role: "ADMIN" | "CUSTOMER"): Promise<void> {
  const token = await createSessionToken(userId, role);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });

  // Backward compatibility cookies (mirrored, but session cookie is verified)
  cookieStore.set("userId", userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });

  cookieStore.set("userRole", role, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

/**
 * Clears session cookies upon logout.
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete("userId");
  cookieStore.delete("userRole");
}

/**
 * Returns current authenticated user session if valid, or null.
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (sessionToken) {
      const verified = await verifySessionToken(sessionToken);
      if (verified) return verified;
    }

    // In dev or edge cases if only legacy cookies exist, do not grant ADMIN unless signed
    return null;
  } catch {
    return null;
  }
}

/**
 * Asserts that the requester is an authenticated user.
 */
export async function requireAuth(): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("Unauthorized: Please sign in to continue.");
  }
  return session;
}

/**
 * Asserts that the requester is an authorized ADMIN.
 */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Forbidden: Administrator access required.");
  }
  return session;
}
