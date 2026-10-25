"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { pingIndexNow } from "@/lib/seo/indexnow";

export interface CSVProductRow {
    name: string;
    slug: string;
    description: string;
    basePrice: string;
    category: string;
    size: string;
    color: string;
    stock: string;
    sku: string;
}

interface ImportResult {
    success: boolean;
    message: string;
    stats?: {
        productsCreated: number;
        productsUpdated: number;
        variantsCreated: number;
        categoriesCreated: number;
    };
    errors?: string[];
}

export async function importProducts(csvData: CSVProductRow[]): Promise<ImportResult> {
    await requireAdmin();
    const errors: string[] = [];
    let productsCreated = 0;
    let productsUpdated = 0;
    let variantsCreated = 0;
    let categoriesCreated = 0;

    try {
        // Validate CSV data
        if (!csvData || csvData.length === 0) {
            return {
                success: false,
                message: "No data to import",
            };
        }

        // Group rows by slug
        const productGroups = csvData.reduce((acc, row) => {
            if (!acc[row.slug]) {
                acc[row.slug] = [];
            }
            acc[row.slug].push(row);
            return acc;
        }, {} as Record<string, CSVProductRow[]>);

        // Process each product group
        for (const [slug, rows] of Object.entries(productGroups)) {
            try {
                // Get the first row for product-level data
                const firstRow = rows[0];

                // Validate required fields
                if (!firstRow.name || !firstRow.slug || !firstRow.category) {
                    errors.push(`Missing required fields for product: ${slug}`);
                    continue;
                }

                // Find or create category
                let category = await db.category.findFirst({
                    where: {
                        name: {
                            equals: firstRow.category,
                            // mode: 'insensitive',
                        },
                    },
                });

                if (!category) {
                    // Create category with slug from name
                    const categorySlug = firstRow.category
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '');

                    category = await db.category.create({
                        data: {
                            name: firstRow.category,
                            slug: categorySlug,
                        },
                    });
                    categoriesCreated++;
                }

                // Check if product exists
                const existingProduct = await db.product.findUnique({
                    where: { slug },
                });

                let product;
                if (existingProduct) {
                    // Update existing product
                    product = await db.product.update({
                        where: { slug },
                        data: {
                            name: firstRow.name,
                            description: firstRow.description || "",
                            basePrice: parseFloat(firstRow.basePrice) || 0,
                            categoryId: category.id,
                        },
                    });
                    productsUpdated++;
                } else {
                    // Create new product
                    product = await db.product.create({
                        data: {
                            name: firstRow.name,
                            slug: slug,
                            description: firstRow.description || "",
                            basePrice: parseFloat(firstRow.basePrice) || 0,
                            categoryId: category.id,
                        },
                    });
                    productsCreated++;
                }

                // Create variants for each row
                for (const row of rows) {
                    try {
                        // Validate variant data
                        if (!row.sku || !row.size || !row.color) {
                            errors.push(`Missing variant data for SKU: ${row.sku || 'unknown'}`);
                            continue;
                        }

                        // Check if variant with this SKU already exists
                        const existingVariant = await db.productVariant.findUnique({
                            where: { sku: row.sku },
                        });

                        if (existingVariant) {
                            // Update existing variant
                            await db.productVariant.update({
                                where: { sku: row.sku },
                                data: {
                                    size: row.size,
                                    color: row.color,
                                    price: parseFloat(row.basePrice) || 0,
                                    stock: parseInt(row.stock) || 0,
                                },
                            });
                        } else {
                            // Create new variant
                            await db.productVariant.create({
                                data: {
                                    sku: row.sku,
                                    size: row.size,
                                    color: row.color,
                                    price: parseFloat(row.basePrice) || 0,
                                    stock: parseInt(row.stock) || 0,
                                    productId: product.id,
                                },
                            });
                            variantsCreated++;
                        }
                    } catch (variantError) {
                        errors.push(`Error creating variant ${row.sku}: ${variantError instanceof Error ? variantError.message : 'Unknown error'}`);
                    }
                }
            } catch (productError) {
                errors.push(`Error processing product ${slug}: ${productError instanceof Error ? productError.message : 'Unknown error'}`);
            }
        }

        // Revalidate product pages
        revalidatePath("/admin/products");
        revalidatePath("/admin/inventory");
        revalidatePath("/rugs");
        revalidatePath("/sitemap.xml");

        // Auto-ping IndexNow with all successfully created/updated products
        const successfulSlugs = Object.keys(productGroups).filter(
            (slug) => !errors.some((err) => err.includes(slug))
        );
        if (successfulSlugs.length > 0) {
            const urlsToPing = successfulSlugs.map((s) => `/product/${s}`);
            await pingIndexNow(urlsToPing);
        }

        return {
            success: errors.length === 0,
            message: errors.length === 0
                ? "Import completed successfully"
                : `Import completed with ${errors.length} error(s)`,
            stats: {
                productsCreated,
                productsUpdated,
                variantsCreated,
                categoriesCreated,
            },
            errors: errors.length > 0 ? errors : undefined,
        };
    } catch (error) {
        console.error("Bulk import error:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to import products",
            errors: [error instanceof Error ? error.message : "Unknown error"],
        };
    }
}
