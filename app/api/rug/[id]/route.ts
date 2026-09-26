import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await db.product.findUnique({
      where: { id },
      include: {
        images: true,
        variants: true,
        specs: true,
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Rug product not found" }, { status: 404 });
    }

    return NextResponse.json({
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
    });
  } catch (error: any) {
    console.error("API GET /api/rug/[id] error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch rug data" }, { status: 500 });
  }
}
