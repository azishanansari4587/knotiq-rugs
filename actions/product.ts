/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";

// Define strict types for our complex nested data
// Define strict types matching the Zod schema
type ProductData = {
  name: string;
  description: string;
  basePrice: number;
  categoryId: string;
  collectionId: string | null;
  isFeatured: boolean;
  isArchived: boolean;

  fulfillmentType?: string;
  deliveryProcess?: string | null;
  careInstructions?: string | null;
  shippingReturns?: string | null;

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
  } catch (error) {
    console.error("Error deleting product:", error);
    throw new Error("Failed to delete product");
  }
};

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

  // 1. Flatten Data for DB
  const flatVariants: any[] = [];
  const flatImages: any[] = [];
  const distinctColors: string[] = [];
  const distinctSizes: string[] = [];

  data.variantGroups.forEach((group) => {
    if (!distinctColors.includes(group.color)) distinctColors.push(group.color);

    // Images for this color
    if (group.images) {
      group.images.forEach((url) => {
        flatImages.push({
          url,
          color: group.color,
          isMain: false,
        });
      });
    }

    // Variants for this color
    group.variants.forEach((v) => {
      if (!distinctSizes.includes(v.size)) distinctSizes.push(v.size);

      flatVariants.push({
        size: v.size,
        shape: v.shape || null,
        color: group.color,
        price: v.price,
        stock: v.stock,
        fulfillmentType: v.fulfillmentType || data.fulfillmentType || "Ready to ship",
        deliveryProcess: v.deliveryProcess || data.deliveryProcess || null,
        sku: v.sku || `${slug}-${group.color}-${v.size}`.toUpperCase(),
      });
    });
  });

  // 2. Construct Options JSON
  const optionsJson = {
    colors: distinctColors,
    sizes: distinctSizes,
  };

  try {
    await db.product.create({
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
        categoryId: data.categoryId,
        collectionId: data.collectionId || null,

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

    revalidatePath("/admin/products");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create product:", error);
    return { error: `Failed to create product: ${error.message}` };
  }
}

export async function updateProduct(id: string, data: ProductData) {
  await requireAdmin();
  if (!id || !data.name) {
    return { error: "Missing ID or Name" };
  }

  // 1. Flatten Data (Identical logic to create)
  const flatVariants: any[] = [];
  const flatImages: any[] = [];
  const distinctColors: string[] = [];
  const distinctSizes: string[] = [];

  data.variantGroups.forEach((group) => {
    if (!distinctColors.includes(group.color)) distinctColors.push(group.color);

    if (group.images) {
      group.images.forEach((url) => {
        flatImages.push({
          url,
          color: group.color,
        });
      });
    }

    group.variants.forEach((v) => {
      if (!distinctSizes.includes(v.size)) distinctSizes.push(v.size);
      flatVariants.push({
        size: v.size,
        shape: v.shape || null,
        color: group.color,
        price: v.price,
        stock: v.stock,
        fulfillmentType: v.fulfillmentType || data.fulfillmentType || "Ready to ship",
        deliveryProcess: v.deliveryProcess || data.deliveryProcess || null,
        sku: v.sku || `${data.name.substring(0, 3)}-${group.color}-${v.size}`.toUpperCase(),
      });
    });
  });

  const optionsJson = {
    colors: distinctColors,
    sizes: distinctSizes,
  };

  try {
    await db.product.update({
      where: { id },
      data: {
        name: data.name,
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


    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update product:", error);
    return { error: "Failed to update product" };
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

