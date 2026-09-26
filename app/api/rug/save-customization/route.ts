import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, userId, originalColors, customizedColors, previewImage } = body;

    if (!productId || !originalColors || !customizedColors) {
      return NextResponse.json(
        { error: "productId, originalColors, and customizedColors are required" },
        { status: 400 }
      );
    }

    const customization = await (db as any).rugCustomization.create({
      data: {
        productId,
        userId: userId || null,
        originalColors,
        customizedColors,
        previewImage: previewImage || null,
      },
    });

    return NextResponse.json({
      success: true,
      customizationId: customization.id,
      customization,
    });
  } catch (error: any) {
    console.error("API /api/rug/save-customization error:", error);
    return NextResponse.json({ error: error.message || "Failed to save customization" }, { status: 500 });
  }
}
