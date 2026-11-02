import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashIpOrUserAgent } from "@/lib/newsletter/tokens";

// 1x1 transparent GIF (43 bytes)
const TRANSPARENT_GIF_BUFFER = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const sendId = url.searchParams.get("s");

    if (sendId) {
      const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
      const ua = req.headers.get("user-agent") || "unknown";

      // Process in background without blocking response
      (async () => {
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
                  type: "OPEN",
                  meta: {
                    ipHash: hashIpOrUserAgent(ip),
                    userAgent: ua.substring(0, 200),
                  },
                },
              }),
              db.newsletterSend.update({
                where: { id: send.id },
                data: {
                  openCount: { increment: 1 },
                  firstOpenAt: send.firstOpenAt || new Date(),
                },
              }),
              db.subscriber.update({
                where: { id: send.subscriberId },
                data: {
                  lastEngagedAt: new Date(),
                  engagementScore: Math.min(100, (send.subscriber.engagementScore || 50) + 2),
                },
              }),
            ]);
          }
        } catch (dbErr) {
          console.warn("[Newsletter Track Open] DB logging error:", dbErr);
        }
      })().catch(() => {});
    }
  } catch (err) {
    console.warn("[Newsletter Track Open] Handler error:", err);
  }

  return new NextResponse(TRANSPARENT_GIF_BUFFER, {
    status: 200,
    headers: {
      "Content-Type": "image/gif",
      "Content-Length": String(TRANSPARENT_GIF_BUFFER.length),
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

