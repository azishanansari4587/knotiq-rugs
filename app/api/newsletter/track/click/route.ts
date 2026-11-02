import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/newsletter/constants";
import { hashIpOrUserAgent } from "@/lib/newsletter/tokens";

const ALLOWED_HOSTS = new Set([
  "knotiqrugs.com",
  "www.knotiqrugs.com",
  "localhost",
  "127.0.0.1",
]);

try {
  const parsedSite = new URL(SITE_URL);
  ALLOWED_HOSTS.add(parsedSite.hostname);
} catch {
  // Ignore fallback
}

function validateRedirectUrl(target: string | null): string {
  if (!target) return SITE_URL;

  // Relative URL check
  if (target.startsWith("/") && !target.startsWith("//")) {
    return `${SITE_URL}${target}`;
  }

  try {
    const parsed = new URL(target);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      if (ALLOWED_HOSTS.has(parsed.hostname) || parsed.hostname.endsWith(".knotiqrugs.com")) {
        return parsed.toString();
      }
    }
  } catch {
    // Malformed URL
  }

  // Fallback to safe homepage if domain is untrusted
  return SITE_URL;
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const sendId = url.searchParams.get("s");
  const targetUrl = url.searchParams.get("u");
  const destination = validateRedirectUrl(targetUrl);

  if (sendId) {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const ua = req.headers.get("user-agent") || "unknown";

    try {
      const send = await db.newsletterSend.findUnique({
        where: { id: sendId },
        include: { subscriber: true },
      });

      if (send) {
        await db.$transaction([
          db.newsletterEvent.create({
            data: {
              sendId: send.id,
              type: "CLICK",
              url: destination,
              meta: {
                ipHash: hashIpOrUserAgent(ip),
                userAgent: ua.substring(0, 200),
              },
            },
          }),
          db.newsletterSend.update({
            where: { id: send.id },
            data: {
              clickCount: { increment: 1 },
            },
          }),
          db.subscriber.update({
            where: { id: send.subscriberId },
            data: {
              lastEngagedAt: new Date(),
              engagementScore: Math.min(100, (send.subscriber.engagementScore || 50) + 5),
            },
          }),
        ]);
      }
    } catch (err) {
      console.warn("[Newsletter Track Click] Event recording error:", err);
    }
  }

  return NextResponse.redirect(destination, { status: 302 });
}

