"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { checkLoginRateLimit, resetLoginRateLimit, getClientIp } from "@/lib/rate-limiter";
import { createSessionToken, setSessionCookie, getCurrentSession } from "@/lib/auth-session";
import { requireAdmin } from "@/lib/require-admin";
import { verifyTotpToken, generateTotpSecret } from "@/lib/totp";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";

export interface AdminLoginResult {
  success: boolean;
  message?: string;
  requiresMfa?: boolean;
  redirectUrl?: string;
}

/**
 * Sanitizes a redirect path to ensure it is a safe relative same-origin path
 */
function sanitizeCallbackUrl(url?: string | null): string {
  if (!url || typeof url !== "string") {
    return "/admin/dashboard";
  }

  const trimmed = url.trim();
  // Must start with a single slash and not double slashes or backslashes
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    // Only allow admin-scoped paths for staff redirect
    if (trimmed.startsWith("/admin")) {
      return trimmed;
    }
  }

  return "/admin/dashboard";
}

/**
 * Staff-only authentication action with progressive rate limiting,
 * role restriction, and optional/mandatory TOTP MFA.
 */
export async function adminLoginAction(formData: FormData): Promise<AdminLoginResult> {
  try {
    const rawEmail = formData.get("email") as string;
    const password = formData.get("password") as string;
    const mfaCode = formData.get("mfaCode") as string | null;
    const callbackUrl = formData.get("callbackUrl") as string | null;

    const email = sanitizeEmail(rawEmail);
    if (!email || !password) {
      return { success: false, message: "Email and password are required." };
    }

    const headerList = await headers();
    const clientIp = getClientIp(headerList);

    // 1. Check progressive rate limit (IP + Account combined)
    const rateLimit = await checkLoginRateLimit({ ip: clientIp, email });
    if (!rateLimit.success) {
      const waitSeconds = rateLimit.resetSeconds || 60;
      return {
        success: false,
        message: `Too many login attempts. Please wait ${waitSeconds}s before retrying.`,
      };
    }

    // 2. Fetch user
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user || !user.password) {
      return { success: false, message: "Invalid staff credentials." };
    }

    // 3. Verify password
    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      return { success: false, message: "Invalid staff credentials." };
    }

    // 4. Verify ADMIN role
    if (user.role !== "ADMIN") {
      return { success: false, message: "Access restricted: Staff credentials required." };
    }

    const typedUser = user as typeof user & {
      mfaEnabled?: boolean;
      mfaSecret?: string | null;
      sessionVersion?: number;
    };

    // 5. MFA Verification
    if (typedUser.mfaEnabled && typedUser.mfaSecret) {
      if (!mfaCode || mfaCode.trim().length === 0) {
        return {
          success: false,
          requiresMfa: true,
          message: "Please enter your 6-digit authenticator code.",
        };
      }

      const cleanCode = sanitizeText(mfaCode.trim(), 6);
      const isMfaValid = verifyTotpToken(typedUser.mfaSecret, cleanCode);
      if (!isMfaValid) {
        return {
          success: false,
          requiresMfa: true,
          message: "Invalid or expired authenticator code.",
        };
      }
    }

    // 6. Reset rate limit on successful authentication
    await resetLoginRateLimit({ ip: clientIp, email });

    // 7. Set session cookie with admin role and sessionVersion
    await setSessionCookie(user.id, "ADMIN", typedUser.sessionVersion || 1);

    const safeRedirect = sanitizeCallbackUrl(callbackUrl);

    return {
      success: true,
      redirectUrl: safeRedirect,
    };
  } catch (error) {
    console.error("Admin login error:", error);
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    };
  }
}

/**
 * Setup TOTP MFA for an authenticated admin
 */
export async function setupAdminMfaAction() {
  const session = await requireAdmin();

  const { secret, otpauthUri } = generateTotpSecret();

  return {
    success: true,
    secret,
    otpauthUri,
  };
}

/**
 * Confirm and activate TOTP MFA for an authenticated admin
 */
export async function confirmAdminMfaAction(secret: string, code: string) {
  const session = await requireAdmin();

  if (!secret || !code) {
    return { success: false, message: "Secret and code are required." };
  }

  const isValid = verifyTotpToken(secret, code.trim());
  if (!isValid) {
    return { success: false, message: "Invalid code. Please try again." };
  }

  await (db.user as any).update({
    where: { id: session.userId },
    data: {
      mfaSecret: secret,
      mfaEnabled: true,
    },
  });

  return { success: true, message: "Two-factor authentication enabled successfully." };
}
