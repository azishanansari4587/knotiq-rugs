import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { getCurrentSession } from "@/lib/auth-session";
import { sanitizeText } from "@/lib/sanitize";

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting (max 20 customization saves per minute per IP)
    const ip = getClientIp(req.headers);
    const rateLimit = await checkRateLimit(`save_customization_${ip}`, { maxRequests: 20, windowSeconds: 60 });

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Please wait ${rateLimit.resetSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { productId, originalColors, customizedColors, previewImage } = body;

    if (!productId || typeof productId !== "string" || !originalColors || !customizedColors) {
      return NextResponse.json(
        { error: "productId, originalColors, and customizedColors are required" },
        { status: 400 }
      );
    }

    // Limit previewImage size to 2MB to prevent DB bloat/denial of service
    let safePreviewImage: string | null = null;
    if (previewImage && typeof previewImage === "string") {
      if (previewImage.length > 2 * 1024 * 1024) {
        return NextResponse.json(
          { error: "previewImage payload exceeds maximum allowed size (2MB)" },
          { status: 413 }
        );
      }
      safePreviewImage = previewImage;
    }

    // Determine authenticated user if available (don't trust arbitrary client-supplied userId)
    const session = await getCurrentSession();
    const verifiedUserId = session?.userId || null;

    const cleanProductId = sanitizeText(productId, 100);

    const customization = await (db as any).rugCustomization.create({
      data: {
        productId: cleanProductId,
        userId: verifiedUserId,
        originalColors,
        customizedColors,
        previewImage: safePreviewImage,
      },
    });

    return NextResponse.json({
      success: true,
      customizationId: customization.id,
      customization,
    });
  } catch (error: any) {
    console.error("API /api/rug/save-customization error:", error);
    return NextResponse.json({ error: "Failed to save customization" }, { status: 500 });
  }
}
