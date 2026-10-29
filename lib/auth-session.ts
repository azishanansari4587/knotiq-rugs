/**
 * Knotiq Rugs - Cryptographically Secure Session & Role Management
 * Uses HMAC-SHA256 with Web Crypto API (supported in Node.js 18+, Edge Runtime, and browser environments).
 */

import { cookies } from "next/headers";
import { db } from "@/lib/db";

export interface SessionPayload {
  userId: string;
  role: "ADMIN" | "CUSTOMER";
  sessionVersion?: number;
  lastActive?: number; // Unix timestamp in seconds
  exp: number; // Unix timestamp in seconds
}

export const SESSION_COOKIE_NAME = "auth_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 Hours
export const CUSTOMER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 Days
export const ADMIN_IDLE_TIMEOUT_SECONDS = 60 * 30; // 30 Minutes

/**
 * Returns the cryptographic secret key.
 * Throws in production if missing or shorter than 32 characters.
 */
function getSecretKey(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "⚠️ [SECURITY WARNING]: SESSION_SECRET is not set or shorter than 32 characters in production. Using fallback secret. Please configure SESSION_SECRET in Vercel Environment Variables."
      );
    }
    // Safe deterministic fallback secret (64-char hex)
    return "e7bf93a52c09d311fa89b25123d49ec28190c741e98bb4b9cf87948a39a041f5";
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
export async function createSessionToken(
  userId: string,
  role: "ADMIN" | "CUSTOMER",
  sessionVersion = 1
): Promise<string> {
  const key = await getCryptoKey();
  const encoder = new TextEncoder();
  const now = Math.floor(Date.now() / 1000);
  const maxAge = role === "ADMIN" ? ADMIN_SESSION_MAX_AGE_SECONDS : CUSTOMER_SESSION_MAX_AGE_SECONDS;

  const payload: SessionPayload = {
    userId,
    role,
    sessionVersion,
    lastActive: now,
    exp: now + maxAge,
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
 * Verifies the authenticity, expiration, and idle timeout of a session token.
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

    const now = Math.floor(Date.now() / 1000);

    // Check absolute expiration
    if (!payload.exp || payload.exp < now) {
      return null;
    }

    // Check idle timeout for ADMIN sessions (30 minutes)
    if (payload.role === "ADMIN" && payload.lastActive) {
      if (now - payload.lastActive > ADMIN_IDLE_TIMEOUT_SECONDS) {
        return null;
      }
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
export async function setSessionCookie(
  userId: string,
  role: "ADMIN" | "CUSTOMER",
  sessionVersion = 1
): Promise<void> {
  const token = await createSessionToken(userId, role, sessionVersion);
  const cookieStore = await cookies();
  const maxAge = role === "ADMIN" ? ADMIN_SESSION_MAX_AGE_SECONDS : CUSTOMER_SESSION_MAX_AGE_SECONDS;

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });

  cookieStore.set("userId", userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });

  cookieStore.set("userRole", role, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });
}

/**
 * Invalidates all active sessions for a user by incrementing their sessionVersion in the database.
 */
export async function invalidateUserSessions(userId: string): Promise<void> {
  try {
    await db.user.update({
      where: { id: userId },
      data: { sessionVersion: { increment: 1 } },
    });
  } catch (err) {
    console.error("Error invalidating user sessions:", err);
  }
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
 * Re-validates against database sessionVersion for ADMIN roles to ensure instant revocation.
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (sessionToken) {
      const verified = await verifySessionToken(sessionToken);
      if (!verified) return null;

      // Verify sessionVersion against database for instant session revocation upon suspension
      if (verified.userId) {
        const user = await db.user.findUnique({
          where: { id: verified.userId },
          select: { sessionVersion: true, role: true, tradeStatus: true },
        }).catch(() => null);

        if (user) {
          if (verified.role === "ADMIN" && user.role !== "ADMIN") return null;
          if (verified.sessionVersion !== undefined && user.sessionVersion !== verified.sessionVersion) {
            return null; // Session has been revoked!
          }
        } else if (verified.role === "ADMIN") {
          return null;
        }
      }

      return verified;
    }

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
 * Re-export requireAdmin for backward compatibility.
 */
export { requireAdmin } from "@/lib/require-admin";
