import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { getCachedSettings } from "@/lib/cache-helpers";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";
import { buildChatTools } from "@/lib/chat/tools";

export const maxDuration = 30;

export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return NextResponse.json({ error: "Chat is not configured." }, { status: 503 });
  }

  const ip = getClientIp(req.headers);
  const limit = await checkRateLimit(`chat_${ip}`, { maxRequests: 15, windowSeconds: 60 });
  if (!limit.success) {
    return NextResponse.json(
      { error: `Too many messages. Please wait ${limit.resetSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(limit.resetSeconds) } }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  const messages = (body.messages as UIMessage[]).slice(-12); // cap tokens
  const locale = body.locale === "ar" ? "ar" : "en";
  const settings = await getCachedSettings();

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system: buildSystemPrompt(locale),
    messages: await convertToModelMessages(messages),
    tools: buildChatTools(settings?.isPriceVisible ?? true),
    stopWhen: stepCountIs(5),
    maxOutputTokens: 700,
  });

  return result.toUIMessageStreamResponse();
}
