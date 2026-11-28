import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { sanitizeText } from "@/lib/sanitize";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ip = getClientIp(req.headers);
    const rateLimit = await checkRateLimit(`rug_get_${ip}`, { maxRequests: 60, windowSeconds: 60 });
    if (!rateLimit.success) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { id } = await params;
    const cleanId = sanitizeText(id, 100);

    const product = await db.product.findUnique({
      where: { id: cleanId },
      include: {
        images: true,
        variants: true,
        specs: true,
        category: true,
      },
    });

    if (!product || product.isArchived) {
      return NextResponse.json({ error: "Rug product not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        rug: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          basePrice: product.basePrice,
          dominantColors: product.dominantColors || ["#F5EAD7", "#D8C2A5", "#1D3557", "#C76B3C"],
          images: product.images,
          variants: product.variants,
          specs: product.specs,
          category: product.category,
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    console.error("API GET /api/rug/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch rug data" }, { status: 500 });
  }
}
