"use server";

import { db } from "@/lib/db";
import { extractDominantColors } from "@/lib/color-analyzer";

export async function analyzeRugColorsAction(productId: string) {
  try {
    const product = await db.product.findUnique({
      where: { id: productId },
      include: { images: true },
    });

    if (!product) {
      return { success: false, error: "Product not found" };
    }

    // Check if product already has dominant colors
    if (product.dominantColors && Array.isArray(product.dominantColors) && product.dominantColors.length > 0) {
      return { success: true, colors: product.dominantColors as string[] };
    }

    // Find main image
    const mainImage = product.images.find((i) => i.isMain)?.url || product.images[0]?.url;

    if (!mainImage) {
      return { success: false, error: "Product has no images to analyze" };
    }

    // Extract dominant colors
    const colors = await extractDominantColors(mainImage, 4);

    // Save to database
    await (db.product as any).update({
      where: { id: productId },
      data: { dominantColors: colors },
    });

    return { success: true, colors };
  } catch (error: any) {
    console.error("analyzeRugColorsAction error:", error);
    return { success: false, error: error.message || "Failed to analyze rug colors" };
  }
}

export async function saveRugCustomizationAction({
  productId,
  userId,
  originalColors,
  customizedColors,
  previewImage,
}: {
  productId: string;
  userId?: string;
  originalColors: string[];
  customizedColors: string[];
  previewImage?: string;
}) {
  try {
    const customization = await (db as any).rugCustomization.create({
      data: {
        productId,
        userId: userId || null,
        originalColors,
        customizedColors,
        previewImage: previewImage || null,
      },
    });

    return { success: true, customizationId: customization.id, customization };
  } catch (error: any) {
    console.error("saveRugCustomizationAction error:", error);
    return { success: false, error: error.message || "Failed to save customization" };
  }
}

export async function getRugCustomizationAction(customizationId: string) {
  try {
    const customization = await (db as any).rugCustomization.findUnique({
      where: { id: customizationId },
      include: { product: true },
    });

    if (!customization) {
      return { success: false, error: "Customization not found" };
    }

    return { success: true, customization };
  } catch (error: any) {
    console.error("getRugCustomizationAction error:", error);
    return { success: false, error: error.message || "Failed to fetch customization" };
  }
}
