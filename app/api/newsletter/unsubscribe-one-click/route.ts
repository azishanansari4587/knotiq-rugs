import { NextRequest, NextResponse } from "next/server";
import { verifyNewsletterToken } from "@/lib/newsletter/tokens";
import { unsubscribeSubscriber } from "@/lib/newsletter/service";
import { SITE_URL } from "@/lib/newsletter/constants";

/**
 * RFC 8058 One-Click Unsubscribe Endpoint
 *
 * MUA (Gmail, Yahoo, Apple Mail) sends POST with body: `List-Unsubscribe=One-Click`
 * Must complete without further user action and return 200 OK.
 * If accessed via GET (e.g., human clicks link), redirect gracefully to web unsubscribe page.
 */
export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let token = url.searchParams.get("token");

    // Also check form body if token wasn't in URL
    if (!token) {
      try {
        const formData = await req.formData();
        token = (formData.get("token") as string) || null;
      } catch {
        // Body might be plain text or already consumed
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: "Missing unsubscribe token" },
        { status: 400 }
      );
    }

    const verification = verifyNewsletterToken(token, "UNSUB");
    if (!verification.valid || !verification.payload) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 400 }
      );
    }

    const result = await unsubscribeSubscriber({
      token,
      reason: "RFC-8058-One-Click-Header",
    });

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 422 });
    }

    return NextResponse.json({
      success: true,
      message: "Unsubscribed successfully via RFC 8058 one-click standard.",
    });
  } catch (error) {
    console.error("RFC 8058 one-click error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const target = token
    ? `${SITE_URL}/unsubscribe?token=${encodeURIComponent(token)}`
    : `${SITE_URL}/unsubscribe`;

  return NextResponse.redirect(target, { status: 302 });
}

