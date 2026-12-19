/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath, revalidateTag } from "next/cache";
import { unstable_cache } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";
import { pingIndexNow } from "@/lib/seo/indexnow";

export async function createCategory(formData: FormData) {
    await requireAdmin();
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const imageUrl = formData.get("imageUrl") as string;

    if (!name) {
        return { error: "Name is required" };
    }

    // Simple slug generation
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    try {
        await db.category.create({
            data: {
                name,
                slug,
                description,
                imageUrl,
            },
        });

        revalidatePath("/admin/categories");
        revalidatePath("/rugs");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        try { (revalidateTag as any)("categories", "default"); } catch {}
        await pingIndexNow([`/category/${slug}`, "/rugs"]);
        return { success: true };
    } catch (error) {
        console.error("Failed to create category:", error);
        return { error: "Failed to create category" };
    }
}

export async function getCategories() {
    try {
        const categories = await (db.category as any).findMany({
            orderBy: [
                { sortOrder: "asc" },
                { createdAt: "desc" },
            ],
        });
        return categories;
    } catch (error) {
        console.error("Failed to fetch categories:", error);
        return [];
    }
}

export async function updateCategoriesOrder(items: { id: string; sortOrder: number }[]) {
    try {
        await requireAdmin();
        await db.$transaction(
            items.map((item) =>
                (db.category as any).update({
                    where: { id: item.id },
                    data: { sortOrder: item.sortOrder },
                })
            )
        );

        revalidatePath("/admin/categories");
        revalidatePath("/");
        revalidatePath("/rugs");
        return { success: true };
    } catch (error) {
        console.error("Failed to update categories order:", error);
        return { error: "Failed to update categories order" };
    }
}

export async function deleteCategory(id: string) {
    try {
        await requireAdmin();
        await db.category.delete({
            where: { id },
        });
        revalidatePath("/admin/categories");
        revalidatePath("/rugs");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        try { (revalidateTag as any)("categories", "default"); } catch {}
        return { success: true };
    } catch (error) {
        console.error("Failed to delete category:", error);
        return { error: "Failed to delete category" };
    }
}

export async function updateCategory(id: string, formData: FormData) {
    await requireAdmin();
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const imageUrl = formData.get("imageUrl") as string;

    if (!name) {
        return { error: "Name is required" };
    }

    try {
        await db.category.update({
            where: { id },
            data: {
                name,
                description,
                imageUrl,
            },
        });

        revalidatePath("/admin/categories");
        revalidatePath(`/admin/categories/${id}`);
        revalidatePath("/rugs");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        try { (revalidateTag as any)("categories", "default"); } catch {}
        return { success: true };
    } catch (error) {
        console.error("Failed to update category:", error);
        return { error: "Failed to update category" };
    }
}

/**
 * OPTIMIZED: Server-side filtering with selective field fetching
 * All filtering logic moved to Prisma where clause
 */
import { filterProducts } from "@/lib/product-filters";

export async function getCategoryBySlug(
    slug: string,
    filters?: {
        colors?: string[];
        sizes?: string[];
        isFeatured?: boolean;
        isNew?: boolean;
        inStock?: boolean;
        construction?: string[];
        style?: string[];
        material?: string[];
    }
) {
    if (!slug) return null;

    try {
        const productWhere: any = {
            isArchived: false,
        };

        const isAllRugsSlug = slug.toLowerCase() === "rugs" || slug.toLowerCase() === "all-rugs";
        let category: any = null;

        if (isAllRugsSlug) {
            // First check if a dedicated category with slug "rugs" exists
            category = await db.category.findUnique({
                where: { slug },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                    imageUrl: true,
                    products: {
                        where: productWhere,
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                            description: true,
                            basePrice: true,
                            material: true,
                            construction: true,
                            tags: true,
                            isFeatured: true,
                            createdAt: true,
                            category: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                },
                            },
                            images: {
                                where: { isMain: true },
                                select: {
                                    url: true,
                                    altText: true,
                                },
                                take: 1,
                            },
                            variants: {
                                select: {
                                    color: true,
                                    size: true,
                                    shape: true,
                                    stock: true,
                                    price: true,
                                },
                            },
                            specs: {
                                select: {
                                    name: true,
                                    value: true,
                                },
                            },
                            collection: {
                                select: {
                                    name: true,
                                    slug: true,
                                },
                            },
                        },
                        orderBy: [
                            { sortOrder: "asc" } as any,
                            { createdAt: "desc" },
                        ],
                    },
                },
            });

            // If no single "rugs" category exists, fetch all products from all rug categories
            if (!category) {
                const rugCategories = await db.category.findMany({
                    where: {
                        OR: [
                            { name: { contains: "Rug" } },
                            { slug: { contains: "rug" } },
                        ],
                    },
                    select: { id: true, name: true, slug: true, imageUrl: true }
                });

                const rugCategoryIds = rugCategories.map((c) => c.id);

                const products = await db.product.findMany({
                    where: {
                        ...productWhere,
                        ...(rugCategoryIds.length > 0 ? { categoryId: { in: rugCategoryIds } } : {}),
                    },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        description: true,
                        basePrice: true,
                        material: true,
                        construction: true,
                        tags: true,
                        isFeatured: true,
                        createdAt: true,
                        category: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                        images: {
                            where: { isMain: true },
                            select: {
                                url: true,
                                altText: true,
                            },
                            take: 1,
                        },
                        variants: {
                            select: {
                                color: true,
                                size: true,
                                shape: true,
                                stock: true,
                                price: true,
                            },
                        },
                        specs: {
                            select: {
                                name: true,
                                value: true,
                            },
                        },
                        collection: {
                            select: {
                                name: true,
                                slug: true,
                            },
                        },
                    },
                    orderBy: [
                        { sortOrder: "asc" } as any,
                        { createdAt: "desc" },
                    ],
                });

                const bannerImg = rugCategories.find((c) => c.imageUrl)?.imageUrl ||
                    "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791046156/jumrpl3fhzl1xsbluedh.png";

                category = {
                    id: "all-rugs",
                    name: "All Rugs",
                    slug: "rugs",
                    description: "Explore our complete collection of handmade luxury rugs: Hand-knotted, Hand-tufted, Hand-loom, Flat-weave, and Hand-hooked.",
                    imageUrl: bannerImg,
                    products,
                };
            }
        } else {
            category = await db.category.findUnique({
                where: { slug },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                    imageUrl: true,
                    products: {
                        where: productWhere,
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                            description: true,
                            basePrice: true,
                            material: true,
                            construction: true,
                            tags: true,
                            isFeatured: true,
                            createdAt: true,
                            category: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                },
                            },
                            images: {
                                where: { isMain: true },
                                select: {
                                    url: true,
                                    altText: true,
                                },
                                take: 1,
                            },
                            variants: {
                                select: {
                                    color: true,
                                    size: true,
                                    shape: true,
                                    stock: true,
                                    price: true,
                                },
                            },
                            specs: {
                                select: {
                                    name: true,
                                    value: true,
                                },
                            },
                            collection: {
                                select: {
                                    name: true,
                                    slug: true,
                                },
                            },
                        },
                        orderBy: [
                            { sortOrder: "asc" } as any,
                            { createdAt: "desc" },
                        ],
                    },
                },
            });
        }

        if (!category) {
            const normalized = slug.toLowerCase();
            if (normalized === "runners" || normalized === "runner-rugs") {
                const runnerProducts = await db.product.findMany({
                    where: {
                        isArchived: false,
                        OR: [
                            { name: { contains: "Runner" } },
                            { description: { contains: "Runner" } },
                        ],
                    },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        description: true,
                        basePrice: true,
                        material: true,
                        construction: true,
                        tags: true,
                        isFeatured: true,
                        createdAt: true,
                        category: { select: { id: true, name: true, slug: true } },
                        images: { where: { isMain: true }, select: { url: true, altText: true }, take: 1 },
                        variants: { select: { color: true, size: true, shape: true, stock: true, price: true } },
                        specs: { select: { name: true, value: true } },
                        collection: { select: { name: true, slug: true } },
                    },
                    orderBy: [{ sortOrder: "asc" } as any, { createdAt: "desc" }],
                });
                category = {
                    id: "runners",
                    name: "Runner Rugs",
                    slug: "runners",
                    description: "Handcrafted runner rugs designed for hallways, staircases, and bedside passages with bespoke sizing.",
                    imageUrl: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791046156/jumrpl3fhzl1xsbluedh.png",
                    products: runnerProducts,
                };
            } else if (normalized === "hand-hooked-rugs" || normalized === "hand-hooked") {
                const hookedProducts = await db.product.findMany({
                    where: {
                        isArchived: false,
                        OR: [
                            { name: { contains: "Hook" } },
                            { description: { contains: "Hook" } },
                        ],
                    },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        description: true,
                        basePrice: true,
                        material: true,
                        construction: true,
                        tags: true,
                        isFeatured: true,
                        createdAt: true,
                        category: { select: { id: true, name: true, slug: true } },
                        images: { where: { isMain: true }, select: { url: true, altText: true }, take: 1 },
                        variants: { select: { color: true, size: true, shape: true, stock: true, price: true } },
                        specs: { select: { name: true, value: true } },
                        collection: { select: { name: true, slug: true } },
                    },
                    orderBy: [{ sortOrder: "asc" } as any, { createdAt: "desc" }],
                });
                category = {
                    id: "hand-hooked-rugs",
                    name: "Hand-Hooked Rugs",
                    slug: "hand-hooked-rugs",
                    description: "Textured loop-hooked artisanal rugs hand-crafted with rich tactile depth. Bespoke custom inquiries welcome.",
                    imageUrl: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791046156/jumrpl3fhzl1xsbluedh.png",
                    products: hookedProducts,
                };
            }
        }

        if (!category) return null;

        // Fetch all images separately for products (for hover effect)
        const productsWithAllImages = await Promise.all(
            category.products.map(async (product: any) => {
                const allImages = await db.productImage.findMany({
                    where: { productId: product.id },
                    select: { url: true, altText: true },
                    take: 2, // Only need 2 for main + hover
                    orderBy: { isMain: "desc" },
                });

                return {
                    ...product,
                    images: allImages,
                    basePrice: Number(product.basePrice),
                    variants: product.variants.map((v: any) => ({
                        ...v,
                        price: Number(v.price),
                    })),
                };
            })
        );

        const finalProducts = filters
            ? filterProducts(productsWithAllImages, {
                colors: filters.colors,
                sizes: filters.sizes,
                materials: filters.material,
                construction: filters.construction,
                styles: filters.style,
                inStock: filters.inStock,
                isNew: filters.isNew,
                isFeatured: filters.isFeatured,
            })
            : productsWithAllImages;

        return {
            ...category,
            products: finalProducts,
        };
    } catch (error) {
        console.error("Failed to fetch category by slug:", error);
        return null;
    }
}

/**
 * Cached version for static category data (without filters)
 * Use this for initial page load, then client can apply filters
 */
export const getCachedCategoryBySlug = unstable_cache(
    async (slug: string) => getCategoryBySlug(slug),
    ["category-by-slug"],
    {
        revalidate: 1800, // 30 minutes
        tags: ["category-products"],
    }
);
