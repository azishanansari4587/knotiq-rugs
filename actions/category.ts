/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { unstable_cache } from "next/cache";

export async function createCategory(formData: FormData) {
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
        return { success: true };
    } catch (error) {
        console.error("Failed to create category:", error);
        return { error: "Failed to create category" };
    }
}

export async function getCategories() {
    try {
        const categories = await db.category.findMany({
            orderBy: { createdAt: "desc" },
        });
        return categories;
    } catch (error) {
        console.error("Failed to fetch categories:", error);
        return [];
    }
}

export async function deleteCategory(id: string) {
    try {
        await db.category.delete({
            where: { id },
        });
        revalidatePath("/admin/categories");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete category:", error);
        return { error: "Failed to delete category" };
    }
}

export async function updateCategory(id: string, formData: FormData) {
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
        // Build dynamic where clause for products
        const productWhere: any = {
            isArchived: false,
        };

        // Featured filter
        if (filters?.isFeatured) {
            productWhere.isFeatured = true;
        }

        // New products (created in last 30 days)
        if (filters?.isNew) {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            productWhere.createdAt = {
                gte: thirtyDaysAgo,
            };
        }

        // Color filter (via variants)
        if (filters?.colors && filters.colors.length > 0) {
            productWhere.variants = {
                some: {
                    color: { in: filters.colors },
                },
            };
        }

        // Size filter (via variants)
        if (filters?.sizes && filters.sizes.length > 0) {
            productWhere.variants = {
                some: {
                    ...(productWhere.variants?.some || {}),
                    size: { in: filters.sizes },
                },
            };
        }

        // Stock filter
        if (filters?.inStock) {
            productWhere.variants = {
                some: {
                    ...(productWhere.variants?.some || {}),
                    stock: { gt: 0 },
                },
            };
        }

        // Specification filters (construction, style, material)
        const specFilters = [];
        if (filters?.construction && filters.construction.length > 0) {
            specFilters.push({
                name: "Construction",
                value: { in: filters.construction },
            });
        }
        if (filters?.style && filters.style.length > 0) {
            specFilters.push({
                name: "Style",
                value: { in: filters.style },
            });
        }
        if (filters?.material && filters.material.length > 0) {
            specFilters.push({
                name: "Material",
                value: { in: filters.material },
            });
        }

        if (specFilters.length > 0) {
            productWhere.specs = {
                some: {
                    OR: specFilters,
                },
            };
        }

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
                    orderBy: { createdAt: "desc" },
                });

                const bannerImg = rugCategories.find((c) => c.imageUrl)?.imageUrl ||
                    "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791046156/jumrpl3fhzl1xsbluedh.png";

                category = {
                    id: "all-rugs",
                    name: "All Rugs",
                    slug: "rugs",
                    description: "Explore our complete collection of handmade luxury rugs: Hand-Knotted, Hand-Tufted, Handloom, Flat-Weave and Hand-Hooked.",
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
                    },
                },
            });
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

        return {
            ...category,
            products: productsWithAllImages,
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
