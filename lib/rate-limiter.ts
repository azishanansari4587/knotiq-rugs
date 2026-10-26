/**
 * Knotiq Rugs - Database-Backed Distributed Rate Limiter
 * Uses MySQL via Prisma for persistent, serverless-safe rate limiting across instances.
 * Implements IP + account composite keys, progressive delays, and automatic expiration.
 */

import { db } from "@/lib/db";

export interface RateLimitOptions {
  maxRequests: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetSeconds: number;
  delayMs?: number; // Progressive delay for brute-force defense
}

/**
 * Checks and updates rate limit record in Prisma database.
 */
export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = { maxRequests: 20, windowSeconds: 60 }
): Promise<RateLimitResult> {
  const now = new Date();
  const windowMs = options.windowSeconds * 1000;
  const resetAt = new Date(now.getTime() + windowMs);

  try {
    const record = await db.rateLimit.findUnique({
      where: { key: identifier },
    });

    if (!record || record.resetAt <= now) {
      // Create or reset record
      await db.rateLimit.upsert({
        where: { key: identifier },
        update: {
          count: 1,
          resetAt,
        },
        create: {
          key: identifier,
          count: 1,
          resetAt,
        },
      });

      return {
        success: true,
        remaining: options.maxRequests - 1,
        resetSeconds: options.windowSeconds,
      };
    }

    if (record.count >= options.maxRequests) {
      const remainingMs = Math.max(0, record.resetAt.getTime() - now.getTime());
      return {
        success: false,
        remaining: 0,
        resetSeconds: Math.ceil(remainingMs / 1000),
      };
    }

    // Increment count
    const updated = await db.rateLimit.update({
      where: { key: identifier },
      data: { count: { increment: 1 } },
    });

    const remainingMs = Math.max(0, record.resetAt.getTime() - now.getTime());
    return {
      success: true,
      remaining: Math.max(0, options.maxRequests - updated.count),
      resetSeconds: Math.ceil(remainingMs / 1000),
    };
  } catch (error) {
    console.error("Database rate limit error (failing open):", error);
    // Graceful fallback: do not crash app if DB query fails
    return {
      success: true,
      remaining: 1,
      resetSeconds: options.windowSeconds,
    };
  }
}

/**
 * Enterprise Multi-Tier Login Rate Limiter:
 * 1. Tier 1: Per IP address (prevents one bot attacking many accounts)
 * 2. Tier 2: Per IP + Account (prevents brute forcing a single account from an IP)
 * 3. Calculates progressive delay (exponential backoff)
 */
export async function checkLoginRateLimit({
  ip,
  email,
}: {
  ip: string;
  email: string;
}): Promise<RateLimitResult> {
  const cleanEmail = email.toLowerCase().trim();
  const ipKey = `login_ip_${ip}`;
  const ipAccountKey = `login_pair_${ip}_${cleanEmail}`;

  // 1. IP-level limit: Max 25 attempts per 15 mins across all accounts
  const ipCheck = await checkRateLimit(ipKey, {
    maxRequests: 25,
    windowSeconds: 900,
  });

  if (!ipCheck.success) {
    return {
      success: false,
      remaining: 0,
      resetSeconds: ipCheck.resetSeconds,
      delayMs: 3000,
    };
  }

  // 2. IP + Account limit: Max 5 attempts per 15 mins for the specific pair
  const pairCheck = await checkRateLimit(ipAccountKey, {
    maxRequests: 5,
    windowSeconds: 900,
  });

  if (!pairCheck.success) {
    return {
      success: false,
      remaining: 0,
      resetSeconds: pairCheck.resetSeconds,
      delayMs: 5000,
    };
  }

  // Calculate progressive delay: 0ms for 1st attempt, up to 1.5s for 4th attempt
  const attemptsMade = 5 - pairCheck.remaining;
  const delayMs = attemptsMade > 2 ? Math.min(2000, (attemptsMade - 2) * 500) : 0;

  return {
    success: true,
    remaining: pairCheck.remaining,
    resetSeconds: pairCheck.resetSeconds,
    delayMs,
  };
}

/**
 * Resets rate limit counters upon successful authentication.
 */
export async function resetLoginRateLimit({
  ip,
  email,
}: {
  ip: string;
  email: string;
}): Promise<void> {
  try {
    const cleanEmail = email.toLowerCase().trim();
    await db.rateLimit.deleteMany({
      where: {
        key: { in: [`login_ip_${ip}`, `login_pair_${ip}_${cleanEmail}`] },
      },
    });
  } catch (err) {
    console.error("Error resetting login rate limit:", err);
  }
}

/**
 * Extracts client IP address synchronously from Headers or NextRequest.
 */
export function getClientIp(headers?: Headers | null): string {
  if (headers) {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0].trim();
    }
    const realIp = headers.get("x-real-ip");
    if (realIp) {
      return realIp.trim();
    }
    const cfIp = headers.get("cf-connecting-ip");
    if (cfIp) {
      return cfIp.trim();
    }
  }
  return "127.0.0.1";
}

/**
 * Extracts client IP address by automatically awaiting next/headers.
 */
export async function getClientIpAsync(): Promise<string> {
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    return getClientIp(h);
  } catch {
    return "127.0.0.1";
  }
}

