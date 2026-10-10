/**
 * Knotiq Rugs - In-Memory Sliding Window Rate Limiter
 * Provides IP-based and token-based rate limiting to prevent brute-force attacks,
 * DoS, and API quota abuse.
 */

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

// Cleanup stale entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      if (record.resetAt < now) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}

export interface RateLimitOptions {
  /**
   * Maximum allowed requests within the time window.
   */
  maxRequests: number;
  /**
   * Time window in seconds.
   */
  windowSeconds: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetSeconds: number;
}

/**
 * Checks and updates the rate limit for a given identifier (e.g. IP address or email).
 */
export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = { maxRequests: 20, windowSeconds: 60 }
): RateLimitResult {
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const existing = rateLimitMap.get(identifier);

  if (!existing || existing.resetAt <= now) {
    rateLimitMap.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      success: true,
      remaining: options.maxRequests - 1,
      resetSeconds: options.windowSeconds,
    };
  }

  if (existing.count >= options.maxRequests) {
    const remainingMs = Math.max(0, existing.resetAt - now);
    return {
      success: false,
      remaining: 0,
      resetSeconds: Math.ceil(remainingMs / 1000),
    };
  }

  existing.count += 1;
  const remainingMs = Math.max(0, existing.resetAt - now);
  return {
    success: true,
    remaining: options.maxRequests - existing.count,
    resetSeconds: Math.ceil(remainingMs / 1000),
  };
}

/**
 * Helper to extract client IP from NextRequest or headers.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}
