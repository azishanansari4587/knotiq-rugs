import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createRoomPreviewRequest } from "@/lib/room-preview/service";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const CreateRoomPreviewSchema = z.object({
  productId: z.string().optional().nullable(),
  productName: z.string().min(1, "Product name is required"),
  productSlug: z.string().optional().nullable(),
  productImage: z.string().optional().nullable(),
  selectedSize: z.string().optional().nullable(),
  customerEmail: z.string().email("Please provide a valid email address"),
  customerName: z.string().max(100).optional().nullable(),
  customerNote: z.string().max(500).optional().nullable(),
  consentAccepted: z.boolean().refine((val) => val === true, {
    message: "You must agree to send your room photo on WhatsApp",
  }),
  paymentProvider: z.enum(["stripe", "razorpay"]).default("stripe"),
  currency: z.string().optional(),
});

/**
 * Basic in-memory rate limiter per IP / email to defend payment-start
 */
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || entry.expiresAt < now) {
    rateLimitMap.set(key, { count: 1, expiresAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";
    // Limit: 8 attempts per 10 minutes per IP
    const allowed = checkRateLimit(`room_preview:${ip}`, 8, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = CreateRoomPreviewSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Validation failed";
      return NextResponse.json({ error: firstIssue, details: parsed.error.format() }, { status: 400 });
    }

    const result = await createRoomPreviewRequest(parsed.data);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err: any) {
    console.error("[RoomPreview Create Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create Room Preview request" },
      { status: 500 }
    );
  }
}
