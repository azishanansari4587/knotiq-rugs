/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { parseJsonArray } from "@/lib/seo/product-seo";
import { SITE_URL } from "@/lib/seo";
import { Shape, normalizeAvailableShapes } from "@/lib/rug-sizes";

// Define strict types for our complex nested data
// Define strict types matching the Zod schema
type ProductData = {
  name: string;
  description: string;
  availableShapes?: Shape[] | null;
  basePrice: number;
  categoryId: string;
  collectionId: string | null;
  isFeatured: boolean;
  isNewArrival?: boolean;
  isArchived: boolean;

  fulfillmentType?: string;
  deliveryProcess?: string | null;
  careInstructions?: string | null;
  shippingReturns?: string | null;

  // SEO & Technical Fields
  metaTitle?: string | null;
  metaDesc?: string | null;
  canonicalUrl?: string | null;
  noindex?: boolean;
  material?: string | null;
  construction?: string | null;
  pileHeight?: string | null;
  backing?: string | null;
  tags?: string | null;
  faq?: string | null;
  externalListings?: string | null;

  // Grouped Data Structure
  variantGroups: {
    color: string;
    images?: string[];
    variants: {
      size: string;
      shape?: string | null;
      price: number;
      stock: number;
      fulfillmentType?: string;
      deliveryProcess?: string | null;
      sku?: string;
    }[];
  }[];

  specs: { name: string; value: string }[];
};

export const deleteProduct = async (id: string) => {
  try {
    await requireAdmin();
    await db.product.delete({
      where: { id },
    });

    revalidatePath("/admin/products");
    revalidatePath("/rugs");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    try { (revalidateTag as any)("products", "default"); } catch {}
  } catch (error) {
    console.error("Error deleting product:", error);
    throw new Error("Failed to delete product");
  }
};

/**
 * Normalizes a SKU segment: uppercase, spaces to "-", strip special characters.
 */
function normalizeSkuSegment(value: string | null | undefined, fallback = ""): string {
  const cleaned = (value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || fallback;
}

/**
 * Generates a deterministic, product-scoped, shape-aware SKU.
 */
function makeSku(
  productSlugOrId: string,
  color: string,
  size: string,
  shape?: string | null
): string {
  const productPart = normalizeSkuSegment(productSlugOrId, "PROD").slice(0, 6);
  const colorPart = normalizeSkuSegment(color, "DEFAULT");
  const shapePart = normalizeSkuSegment(shape || "STD", "STD");
  const sizePart = normalizeSkuSegment(size, "SIZE");
  return [productPart, colorPart, shapePart, sizePart].filter(Boolean).join("-");
}

function variantLookupKey(color: string, size: string, shape?: string | null): string {
  return `${(color || "").trim().toLowerCase()}||${(size || "").trim().toLowerCase()}||${(shape || "").trim().toLowerCase()}`;
}

function buildVariantsAndOptions(
  data: ProductData,
  productSlugOrId: string,
  existingSkuByKey?: Map<string, string>
): {
  flatVariants: any[];
  flatImages: any[];
  optionsJson: { colors: string[]; sizes: string[] };
  duplicateSkuError: string | null;
} {
  const flatVariants: any[] = [];
  const flatImages: any[] = [];
  // Photos are read back ordered by createdAt, so stamp each one 1ms apart to keep the admin's order.
  const imageBaseTime = Date.now();
  const distinctColors: string[] = [];
  const distinctSizes: string[] = [];
  const seenSkus = new Set<string>();
  let duplicateSkuError: string | null = null;

  data.variantGroups.forEach((group) => {
    if (!distinctColors.includes(group.color)) distinctColors.push(group.color);

    if (group.images) {
      group.images.forEach((img: any) => {
        const url = typeof img === "string" ? img : img?.url;
        const altText = typeof img === "object" ? (img?.altText || null) : null;
        const isMain = typeof img === "object" ? Boolean(img?.isMain) : false;
        if (url) {
          flatImages.push({
            url,
            color: group.color,
            isMain,
            altText,
            createdAt: new Date(imageBaseTime + flatImages.length),
          });
        }
      });
    }

    group.variants.forEach((v) => {
      if (!distinctSizes.includes(v.size)) distinctSizes.push(v.size);

      const manualSku = v.sku?.trim();
      const matchedOldSku = existingSkuByKey?.get(
        variantLookupKey(group.color, v.size, v.shape)
      );
      const sku = manualSku || matchedOldSku || makeSku(productSlugOrId, group.color, v.size, v.shape);

      const skuKey = sku.toUpperCase();
      if (seenSkus.has(skuKey) && !duplicateSkuError) {
        duplicateSkuError = `Duplicate SKU: ${sku}`;
      }
      seenSkus.add(skuKey);

      flatVariants.push({
        size: v.size,
        shape: v.shape || null,
        color: group.color,
        price: v.price,
        stock: v.stock,
        fulfillmentType: v.fulfillmentType || data.fulfillmentType || "Ready to ship",
        deliveryProcess: v.deliveryProcess || data.deliveryProcess || null,
        sku,
      });
    });
  });

  return {
    flatVariants,
    flatImages,
    optionsJson: {
      colors: distinctColors,
      sizes: distinctSizes,
    },
    duplicateSkuError,
  };
}

async function formatProductMutationError(
  action: "create" | "update",
  error: any,
  flatVariants: Array<{ sku: string }>,
  excludeProductId?: string
): Promise<string> {
  if (error?.code === "P2002") {
    const skus = flatVariants.map((v) => v.sku).filter(Boolean);
    if (skus.length > 0) {
      try {
        const existing = await db.productVariant.findFirst({
          where: {
            sku: { in: skus },
            ...(excludeProductId ? { productId: { not: excludeProductId } } : {}),
          },
          select: { sku: true },
        });
        if (existing?.sku) {
          return `Duplicate SKU: ${existing.sku}`;
        }
      } catch {
        // Fallback below if DB lookup fails
      }
    }
    return "Duplicate SKU: One of the variant SKUs already exists on another product.";
  }

  const base = action === "create" ? "Failed to create product" : "Failed to update product";
  return error?.message ? `${base}: ${error.message}` : base;
}

export async function createProduct(data: ProductData) {
  await requireAdmin();
  // Basic validation
  if (!data.name || !data.categoryId || !data.basePrice) {
    return { error: "Missing required fields" };
  }

  const slug = data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  // 1. Flatten Data for DB using shared SKU helper
  const { flatVariants, flatImages, optionsJson, duplicateSkuError } =
    buildVariantsAndOptions(data, slug);

  if (duplicateSkuError) {
    return { error: duplicateSkuError };
  }

  try {
    const parsedTags = data.tags
      ? data.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    let parsedFaq: any = null;
    if (data.faq) {
      try {
        parsedFaq = typeof data.faq === "string" ? JSON.parse(data.faq) : data.faq;
      } catch {
        parsedFaq = null;
      }
    }

    let parsedListings: any = null;
    if (data.externalListings) {
      try {
        parsedListings =
          typeof data.externalListings === "string"
            ? JSON.parse(data.externalListings)
            : data.externalListings;
      } catch {
        parsedListings = null;
      }
    }

    const createdProduct = await (db.product as any).create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        basePrice: data.basePrice,
        isFeatured: data.isFeatured,
        isArchived: data.isArchived,
        fulfillmentType: data.fulfillmentType || "Ready to ship",
        deliveryProcess: data.deliveryProcess || null,
        careInstructions: data.careInstructions || null,
        shippingReturns: data.shippingReturns || null,
        availableShapes: normalizeAvailableShapes(data.availableShapes),
        categoryId: data.categoryId,
        collectionId: data.collectionId || null,

        // SEO Fields
        metaTitle: data.metaTitle || null,
        metaDesc: data.metaDesc || null,
        canonicalUrl: data.canonicalUrl || null,
        noindex: Boolean(data.noindex),
        material: data.material || null,
        construction: data.construction || null,
        pileHeight: data.pileHeight || null,
        backing: data.backing || null,
        tags: parsedTags.length > 0 ? parsedTags : null,
        faq: parsedFaq || null,
        externalListings: parsedListings || null,
        slugHistory: [],

        // Save the configuration
        options: optionsJson as any,

        images: {
          createMany: {
            data: flatImages,
          },
        },
        variants: {
          createMany: {
            data: flatVariants,
          },
        },
        specs: {
          createMany: {
            data: data.specs.map((s) => ({
              name: s.name,
              value: s.value,
            })),
          },
        },
      },
    });

    if (data.isNewArrival !== undefined) {
      try {
        await db.$executeRawUnsafe(
          `UPDATE \`Product\` SET \`isNewArrival\` = ? WHERE \`id\` = ?`,
          data.isNewArrival ? 1 : 0,
          createdProduct.id
        );
      } catch (err) {
        console.error("Failed to update isNewArrival flag on create:", err);
      }
    }

    revalidatePath("/admin/products");
    revalidatePath("/rugs");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    try { (revalidateTag as any)("products", "default"); } catch {}
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap");
    revalidatePath(`/product/${slug}`);
    revalidatePath("/rugs");
    await pingIndexNow([`${SITE_URL}/product/${slug}`]);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create product:", error);
    return { error: await formatProductMutationError("create", error, flatVariants) };
  }
}

export async function updateProduct(id: string, data: ProductData) {
  await requireAdmin();
  if (!id || !data.name) {
    return { error: "Missing ID or Name" };
  }

  let flatVariants: any[] = [];
  try {
    const currentProduct = await (db.product as any).findUnique({
      where: { id },
      select: {
        slug: true,
        slugHistory: true,
        variants: {
          select: {
            sku: true,
            color: true,
            size: true,
            shape: true,
          },
        },
      },
    });

    const existingSkuByKey = new Map<string, string>();
    for (const ev of currentProduct?.variants || []) {
      const key = variantLookupKey(ev.color, ev.size, ev.shape);
      if (ev.sku && !existingSkuByKey.has(key)) {
        existingSkuByKey.set(key, ev.sku);
      }
    }

    const built = buildVariantsAndOptions(
      data,
      currentProduct?.slug || id,
      existingSkuByKey
    );
    flatVariants = built.flatVariants;
    const flatImages = built.flatImages;
    const optionsJson = built.optionsJson;

    if (built.duplicateSkuError) {
      return { error: built.duplicateSkuError };
    }

    const parsedTags = data.tags
      ? data.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    let parsedFaq: any = null;
    if (data.faq) {
      try {
        parsedFaq = typeof data.faq === "string" ? JSON.parse(data.faq) : data.faq;
      } catch {
        parsedFaq = null;
      }
    }

    let parsedListings: any = null;
    if (data.externalListings) {
      try {
        parsedListings =
          typeof data.externalListings === "string"
            ? JSON.parse(data.externalListings)
            : data.externalListings;
      } catch {
        parsedListings = null;
      }
    }

    // Slug management & 301 history preservation
    let currentHistory = parseJsonArray<string>(currentProduct?.slugHistory, []);
    let targetSlug = currentProduct?.slug;

    const prospectiveSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    if (currentProduct && currentProduct.slug !== prospectiveSlug) {
      if (!currentHistory.includes(currentProduct.slug)) {
        currentHistory.push(currentProduct.slug);
      }
      targetSlug = prospectiveSlug;
    }

    await (db.product as any).update({
      where: { id },
      data: {
        name: data.name,
        slug: targetSlug,
        slugHistory: currentHistory,
        description: data.description,
        basePrice: data.basePrice,
        categoryId: data.categoryId,
        collectionId: data.collectionId || null,
        isFeatured: data.isFeatured,
        isArchived: data.isArchived,
        fulfillmentType: data.fulfillmentType || "Ready to ship",
        deliveryProcess: data.deliveryProcess || null,
        careInstructions: data.careInstructions || null,
        shippingReturns: data.shippingReturns || null,
        availableShapes: normalizeAvailableShapes(data.availableShapes),

        // SEO Fields
        metaTitle: data.metaTitle || null,
        metaDesc: data.metaDesc || null,
        canonicalUrl: data.canonicalUrl || null,
        noindex: Boolean(data.noindex),
        material: data.material || null,
        construction: data.construction || null,
        pileHeight: data.pileHeight || null,
        backing: data.backing || null,
        tags: parsedTags.length > 0 ? parsedTags : null,
        faq: parsedFaq || null,
        externalListings: parsedListings || null,

        options: optionsJson as any,

        // Nuke and pave strategy
        images: {
          deleteMany: {},
          createMany: {
            data: flatImages,
          },
        },
        variants: {
          deleteMany: {},
          createMany: {
            data: flatVariants,
          },
        },
        specs: {
          deleteMany: {},
          createMany: {
            data: data.specs.map((s) => ({
              name: s.name,
              value: s.value,
            })),
          },
        },
      },
    });

    if (data.isNewArrival !== undefined) {
      try {
        await db.$executeRawUnsafe(
          `UPDATE \`Product\` SET \`isNewArrival\` = ? WHERE \`id\` = ?`,
          data.isNewArrival ? 1 : 0,
          id
        );
      } catch (err) {
        console.error("Failed to update isNewArrival flag on update:", err);
      }
    }

    revalidatePath("/admin/products");
    revalidatePath("/rugs");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    try { (revalidateTag as any)("products", "default"); } catch {}
    revalidatePath(`/admin/products/${id}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/sitemap");
    if (targetSlug) {
      revalidatePath(`/product/${targetSlug}`);
      await pingIndexNow([`${SITE_URL}/product/${targetSlug}`]);
    }
    revalidatePath("/rugs");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update product:", error);
    return { error: await formatProductMutationError("update", error, flatVariants, id) };
  }
}

export async function searchProducts(query: string) {
  try {
    if (!query || query.trim().length === 0) {
      return { success: true, data: [] };
    }

    // 1. Check for Exact/Partial Category Match
    const categoryMatch = await db.category.findFirst({
      where: {
        name: { contains: query }, // Adjust logic if strict matching is preferred
      },
      select: { slug: true, name: true }
    });

    // 2. Check for Exact/Partial Collection Match
    const collectionMatch = await db.collection.findFirst({
      where: {
        name: { contains: query },
      },
      select: { slug: true, name: true }
    });

    // Determine Redirect URL
    let redirectUrl = null;
    if (categoryMatch) {
      // Special case for "Rugs" if you want /rugs instead of /category/rugs
      if (categoryMatch.name.toLowerCase() === 'rugs') {
        redirectUrl = '/rugs';
      } else {
        redirectUrl = `/category/${categoryMatch.slug}`;
      }
    } else if (collectionMatch) {
      redirectUrl = `/collections/${collectionMatch.slug}`;
    }

    const products = await db.product.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { description: { contains: query } },
          { category: { name: { contains: query } } },
        ],
        isArchived: false,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        basePrice: true,
        category: {
          select: {
            name: true,
          },
        },
        images: {
          where: {
            isMain: true,
          },
          take: 1,
          select: {
            url: true,
          },
        },
      },
      take: 5, // Limit results
    });

    // Format results for the frontend
    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.basePrice),
      category: product.category.name,
      image: product.images[0]?.url || "/placeholder.jpg",
    }));

    return { success: true, data: formattedProducts, redirectUrl };
  } catch (error) {
    console.error("Error searching products:", error);
    return { success: false, message: "Failed to search products", data: [], redirectUrl: null };
  }
}

export async function updateProductsOrder(items: { id: string; sortOrder: number }[]) {
  try {
    await requireAdmin();
    await db.$transaction(
      items.map((item) =>
        (db.product as any).update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );

    revalidatePath("/admin/products");
    revalidatePath("/rugs");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    try { (revalidateTag as any)("products", "default"); } catch {}
    revalidatePath("/");
    revalidatePath("/rugs");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update products order:", error);
    return { error: error?.message || "Failed to update products order" };
  }
}

export async function getProductsForReorder(filters?: { categoryId?: string; collectionId?: string }) {
  try {
    await requireAdmin();
    const where: any = {};
    if (filters?.categoryId && filters.categoryId !== "all") {
      where.categoryId = filters.categoryId;
    }
    if (filters?.collectionId && filters.collectionId !== "all") {
      where.collectionId = filters.collectionId;
    }

    const products = await (db.product as any).findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        basePrice: true,
        sortOrder: true,
        isFeatured: true,
        isArchived: true,
        category: {
          select: { id: true, name: true },
        },
        collection: {
          select: { id: true, name: true },
        },
        images: {
          take: 1,
          select: { url: true },
        },
      },
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return products.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.basePrice),
      sortOrder: p.sortOrder ?? 0,
      isFeatured: p.isFeatured,
      isNewArrival: Boolean(p.isNewArrival),
      isArchived: p.isArchived,
      category: p.category?.name || "Uncategorized",
      categoryId: p.category?.id || "",
      collection: p.collection?.name || "None",
      collectionId: p.collection?.id || "",
      imageUrl: p.images[0]?.url || "/placeholder.jpg",
    }));
  } catch (error) {
    console.error("Failed to fetch products for reorder:", error);
    return [];
  }
}

export async function toggleNewArrival(id: string, isNewArrival: boolean) {
  try {
    await requireAdmin();
    await db.$executeRawUnsafe(
      `UPDATE \`Product\` SET \`isNewArrival\` = ? WHERE \`id\` = ?`,
      isNewArrival ? 1 : 0,
      id
    );

    revalidatePath("/admin/products");
    revalidatePath("/rugs");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    try { (revalidateTag as any)("products", "default"); } catch {}
    revalidatePath("/");
    revalidatePath("/rugs");
    return { success: true, isNewArrival };
  } catch (error: any) {
    console.error("Failed to toggle new arrival status:", error);
    return { error: error.message || "Failed to update new arrival status" };
  }
}


