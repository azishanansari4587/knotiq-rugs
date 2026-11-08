import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { REFERRAL_COOKIE_NAME, DEFAULT_COOKIE_ATTRIBUTION_WINDOW_DAYS } from "@/lib/referral/constants";

export const dynamic = "force-dynamic";

/**
 * Public Referral Link Handler: /r/[code]
 * Example: https://knotiqrugs.com/r/AAMNA10
 *
 * 1. Sanitizes and verifies the referral promo code.
 * 2. Logs a privacy-safe ReferralClick (hashed IP, user-agent family).
 * 3. Sets first-party cookies for attribution and automatic cart coupon prefill.
 * 4. Redirects to target landing page or catalog.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await params;
  const cleanCode = (rawCode || "").trim().toUpperCase();

  const url = new URL(request.url);
  const redirectTarget = url.searchParams.get("redirect") || "/";

  // Validate clean code format
  if (!cleanCode || !/^[A-Z0-9_-]+$/.test(cleanCode)) {
    return NextResponse.redirect(new URL(redirectTarget, request.url));
  }

  // Look up referral code
  const referralCode = await db.referralCode.findFirst({
    where: {
      code: cleanCode,
      isActive: true,
    },
    include: { referrer: true },
  });

  if (!referralCode || referralCode.referrer.status !== "ACTIVE") {
    // If not found or referrer paused, redirect without setting attribution
    return NextResponse.redirect(new URL(redirectTarget, request.url));
  }

  // Privacy-safe click logging
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "";
  const ipHash = ip ? crypto.createHash("sha256").update(ip).digest("hex") : null;
  const userAgent = request.headers.get("user-agent") || "";
  const country =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    null;

  let clickId: string | undefined;
  try {
    const click = await db.referralClick.create({
      data: {
        referralCodeId: referralCode.id,
        code: cleanCode,
        ipHash,
        userAgentFamily: userAgent.slice(0, 100),
        country,
        landingPath: redirectTarget,
      },
    });
    clickId = click.id;
  } catch (err) {
    console.error("[Referral Click Log Error]:", err);
  }

  // Build target redirect URL (append referral notification banner flag)
  const targetUrl = new URL(redirectTarget, request.url);
  targetUrl.searchParams.set("ref", cleanCode);

  const response = NextResponse.redirect(targetUrl);

  const maxAgeSeconds = DEFAULT_COOKIE_ATTRIBUTION_WINDOW_DAYS * 24 * 60 * 60;

  // Set first-party referral cookie
  response.cookies.set({
    name: REFERRAL_COOKIE_NAME,
    value: cleanCode,
    path: "/",
    maxAge: maxAgeSeconds,
    sameSite: "lax",
    httpOnly: false, // Accessible to client scripts for UI notification banner
  });

  // Also pre-set user-coupon cookie so existing CartClient picks it up immediately
  response.cookies.set({
    name: "user-coupon",
    value: cleanCode,
    path: "/",
    maxAge: maxAgeSeconds,
    sameSite: "lax",
    httpOnly: false,
  });

  if (clickId) {
    response.cookies.set({
      name: "knotiq_ref_click_id",
      value: clickId,
      path: "/",
      maxAge: maxAgeSeconds,
      sameSite: "lax",
      httpOnly: true,
    });
  }

  return response;
}

