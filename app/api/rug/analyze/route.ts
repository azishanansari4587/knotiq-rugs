import { NextRequest, NextResponse } from "next/server";
import { extractDominantColors } from "@/lib/color-analyzer";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, imageUrl } = body;

    if (!productId && !imageUrl) {
      return NextResponse.json({ error: "productId or imageUrl is required" }, { status: 400 });
    }

    let targetUrl = imageUrl;

    if (productId && !targetUrl) {
      const product = await db.product.findUnique({
        where: { id: productId },
        include: { images: true },
      });
      if (product) {
        targetUrl = product.images.find((i) => i.isMain)?.url || product.images[0]?.url;
      }
    }

    if (!targetUrl) {
      return NextResponse.json({ error: "No image found to analyze" }, { status: 400 });
    }

    const colors = await extractDominantColors(targetUrl, 4);

    if (productId) {
      await (db.product as any).update({
        where: { id: productId },
        data: { dominantColors: colors },
      });
    }

    return NextResponse.json({ success: true, colors });
  } catch (error: any) {
    console.error("API /api/rug/analyze error:", error);
    return NextResponse.json({ error: error.message || "Failed to analyze colors" }, { status: 500 });
  }
}
