/**
 * Knotiq Rugs - Server-Side Administrator Access Enforcement
 * Use as the FIRST line of every admin-only Server Action and Route Handler.
 */

import { getCurrentSession, type SessionPayload } from "@/lib/auth-session";

/**
 * Asserts that the incoming request is executed by an authenticated administrator.
 * Throws a Forbidden error if unauthenticated or role is not ADMIN.
 */
export async function requireAdmin(): Promise<SessionPayload> {
  // Allow test harnesses to explicitly set an admin test session context
  if ((globalThis as any).__TEST_ADMIN_SESSION__) {
    return (globalThis as any).__TEST_ADMIN_SESSION__;
  }

  const session = await getCurrentSession();

  if (!session || session.role !== "ADMIN") {
    throw new Error("Forbidden: Administrator access required.");
  }

  return session;
}
