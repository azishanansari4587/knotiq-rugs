import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UAParser } from "ua-parser-js";
import { detectBot } from "@/lib/tracking/bot-filter";
import {
  determineTrafficChannel,
  sanitizeUrlPath,
  hashIpAddress,
  parseEdgeGeo,
} from "@/lib/tracking/enrich";
import { persistAnalyticsEvents, persistBotHit } from "@/lib/tracking/db";
import { getCurrentSession } from "@/lib/auth-session";
import { TrackingEventName, ServerEnrichedEvent } from "@/lib/tracking/types";

import { checkRateLimit } from "@/lib/rate-limiter";

// Zod schema for incoming event batch
const EventItemSchema = z.object({
  eventId: z.string().min(1),
  eventName: z.string().min(1),
  eventProps: z.record(z.string(), z.unknown()).optional().default({}),
  timestamp: z.string(),
  path: z.string(),
  referrer: z.string().optional(),
  screenResolution: z.string().optional(),
  language: z.string().optional(),
  sessionId: z.string().optional(),
  visitorId: z.string().optional(),
});

const BatchPayloadSchema = z.object({
  events: z.array(EventItemSchema).max(50),
  sentAt: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. CORS Verification
    const origin = req.headers.get("origin");
    const allowedHosts = ["knotiqrugs.com", "www.knotiqrugs.com", "localhost"];
    if (origin) {
      try {
        const originUrl = new URL(origin);
        const isAllowed = allowedHosts.some(
          (h) => originUrl.hostname === h || originUrl.hostname.endsWith(`.${h}`)
        );
        if (!isAllowed && process.env.NODE_ENV === "production") {
          return new NextResponse(null, { status: 403 });
        }
      } catch {
        return new NextResponse(null, { status: 403 });
      }
    }

    // 2. Extract client IP and evaluate Distributed Rate Limiter
    const rawIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "Unknown";
    const ipHash = hashIpAddress(rawIp);

    const rateLimitRes = await checkRateLimit(`track_${ipHash}`, {
      maxRequests: 60,
      windowSeconds: 60,
    });

    if (!rateLimitRes.success) {
      return new NextResponse(
        JSON.stringify({ error: "Rate limit exceeded" }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(rateLimitRes.resetSeconds),
          },
        }
      );
    }

    // 3. User-Agent & Bot Detection
    const userAgent = req.headers.get("user-agent") || "";
    const botCheck = detectBot(userAgent);

    const rawBody = await req.json().catch(() => null);
    if (!rawBody) {
      return new NextResponse(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
    }

    const parsed = BatchPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return new NextResponse(JSON.stringify({ error: "Validation failed" }), { status: 400 });
    }

    const { events } = parsed.data;
    if (events.length === 0) {
      return new NextResponse(JSON.stringify({ ok: true }), { status: 200 });
    }

    // 4. If Bot detected, persist as bot hit and terminate without recording human metrics
    if (botCheck.isBot) {
      for (const ev of events) {
        await persistBotHit({
          userAgent,
          ipHash,
          path: sanitizeUrlPath(ev.path),
          botName: botCheck.botName,
        });
      }
      return new NextResponse(JSON.stringify({ ok: true, bot: true }), { status: 200 });
    }

    // 5. Auto-enrich server attributes
    const parser = new UAParser(userAgent);
    const ua = parser.getResult();
    const device = ua.device.type || (ua.device.model ? "Mobile" : "Desktop");
    const browser = ua.browser.name || "Unknown";
    const os = ua.os.name || "Unknown";

    const geo = parseEdgeGeo(req.headers);

    // Check logged-in user session
    const session = await getCurrentSession().catch(() => null);
    const userId = session?.userId || null;

    const enrichedBatch: ServerEnrichedEvent[] = events.map((ev) => {
      const cleanPath = sanitizeUrlPath(ev.path);
      const utmSource = (ev.eventProps?.utmSource as string) || undefined;
      const utmMedium = (ev.eventProps?.utmMedium as string) || undefined;

      const trafficChannel = determineTrafficChannel(
        ev.referrer,
        utmMedium,
        utmSource
      );

      return {
        eventId: ev.eventId,
        eventName: ev.eventName as TrackingEventName,
        eventProps: ev.eventProps || {},
        timestamp: ev.timestamp,
        path: cleanPath,
        referrer: ev.referrer,
        screenResolution: ev.screenResolution,
        language: ev.language,
        sessionId: ev.sessionId,
        visitorId: ev.visitorId,
        userId,
        trafficChannel,
        device,
        browser,
        os,
        country: geo.country,
        region: geo.region,
        city: geo.city,
        isBot: false,
      };
    });

    await persistAnalyticsEvents(enrichedBatch);

    return new NextResponse(JSON.stringify({ ok: true, count: enrichedBatch.length }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Tracking ingestion error:", error);
    return new NextResponse(JSON.stringify({ error: "Internal error" }), { status: 500 });
  }
}
