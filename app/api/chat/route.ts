import { continueConversation } from "@/app/actions/chat";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // 1. IP-based rate limiting (max 15 chat messages per minute per IP)
    const ip = getClientIp(req.headers);
    const rateLimit = await checkRateLimit(`chat_${ip}`, { maxRequests: 15, windowSeconds: 60 });

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: `Too many chat requests. Please wait ${rateLimit.resetSeconds} seconds.` },
        { status: 429, headers: { "Retry-After": String(rateLimit.resetSeconds) } }
      );
    }

    // 2. Validate request body
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid request payload. 'messages' array is required." },
        { status: 400 }
      );
    }

    // Limit conversation history depth to prevent massive token payloads
    const sanitizedMessages = body.messages.slice(-10);

    return continueConversation(sanitizedMessages);
  } catch (error) {
    console.error("API /api/chat error:", error);
    return NextResponse.json(
      { error: "Failed to process chat conversation." },
      { status: 500 }
    );
  }
}
