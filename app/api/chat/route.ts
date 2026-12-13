import { google } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { getCachedSettings } from "@/lib/cache-helpers";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";
import { buildChatTools } from "@/lib/chat/tools";

export const maxDuration = 30;

// Gemini if its key is set, else the OpenAI-compatible (Groq/Ollama) key the old chatbot used.
function pickModel() {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return google(process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite"); // Google retires models for new keys; override in .env
  if (process.env.OLLAMA_CLOUD_API_KEY) {
    return createOpenAI({
      baseURL: process.env.OLLAMA_BASE_URL || "https://api.groq.com/openai/v1",
      apiKey: process.env.OLLAMA_CLOUD_API_KEY,
    }).chat(process.env.CHAT_MODEL || "llama-3.3-70b-versatile");
  }
  return null;
}

export async function POST(req: Request) {
  const model = pickModel();
  if (!model) {
    return NextResponse.json(
      { error: "No AI key set. Add GOOGLE_GENERATIVE_AI_API_KEY to .env and restart." },
      { status: 503 }
    );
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
    model,
    system: buildSystemPrompt(locale),
    messages: await convertToModelMessages(messages),
    tools: buildChatTools(settings?.isPriceVisible ?? true),
    stopWhen: stepCountIs(5),
    maxOutputTokens: 700,
  });

  return result.toUIMessageStreamResponse({
    onError: (e) => {
      console.error("[chat] stream error:", e);
      return e instanceof Error ? e.message : "Chat failed";
    },
  });
}
