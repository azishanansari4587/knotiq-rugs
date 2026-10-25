import * as z from "zod";
import { ALL_SHAPES } from "@/lib/rug-sizes";

export const optionSchema = z.object({
    name: z.string().min(1, "Option name is required"),
    values: z.array(z.string()).min(1, "At least one value is required"),
});

export const variantSchema = z.object({
    size: z.string().min(1, "Size is required"),
    shape: z.string().optional().nullable(),
    color: z.string().min(1, "Color is required"),
    price: z.coerce.number().min(0, "Price must be positive"),
    stock: z.coerce.number().min(0, "Stock must be positive"),
    sku: z.string().optional(),
    colorCode: z.string().optional(),
});

export const productFormSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().min(1, "Description is required"),
    // Flattened images for submission, but UI uses groups
    images: z.array(z.object({
        url: z.string(),
        color: z.string().optional().nullable()
    })).optional(),
    basePrice: z.coerce.number().min(1, "Base Price must be at least 1"),
    categoryId: z.string().min(1, "Category is required"),
    collectionId: z.string().optional().nullable(),
    availableShapes: z.array(z.enum(ALL_SHAPES as unknown as [string, ...string[]])).default(["Rectangle", "Round", "Runner"]).optional(),
    isFeatured: z.boolean().default(false).optional(),
    isNewArrival: z.boolean().default(false).optional(),
    isArchived: z.boolean().default(false).optional(),

    fulfillmentType: z.string().default("Ready to ship").optional(),
    deliveryProcess: z.string().optional().nullable(),

    careInstructions: z.string().optional().nullable(),
    shippingReturns: z.string().optional().nullable(),

    // Dynamic SEO & Metadata Fields
    metaTitle: z.string().max(60, "Meta title must be 60 characters or less").optional().nullable(),
    metaDesc: z.string().max(155, "Meta description must be 155 characters or less").optional().nullable(),
    canonicalUrl: z.string().optional().nullable(),
    noindex: z.boolean().default(false).optional(),

    // Product Physical Specifications
    material: z.string().optional().nullable(),
    construction: z.string().optional().nullable(),
    pileHeight: z.string().optional().nullable(),
    backing: z.string().optional().nullable(),

    // Structured Catalog Enhancements
    tags: z.string().optional().nullable(),
    faq: z.string().optional().nullable(),
    externalListings: z.string().optional().nullable(),

    // UI Grouped Structure
    variantGroups: z.array(z.object({
        color: z.string().min(1, "Color Name Required"),
        images: z.array(z.union([
            z.string(),
            z.object({
                url: z.string(),
                altText: z.string().optional().nullable(),
                isMain: z.boolean().optional(),
                type: z.string().optional(),
            })
        ])).optional(),
        variants: z.array(z.object({
            size: z.string().min(1, "Size Required"),
            shape: z.string().optional().nullable(),
            price: z.coerce.number().min(0, "Price must be positive"),
            stock: z.coerce.number().min(0, "Stock must be positive"),
            fulfillmentType: z.string().default("Ready to ship"),
            deliveryProcess: z.string().optional().nullable(),
            sku: z.string().optional(),
        }))
    })).min(1, "At least one color group is required"),

    // Submittable flat lists (optional, if we transform before submit)
    // But better to validate the Groups directly.

    specs: z.array(z.object({
        name: z.string().min(1),
        value: z.string().min(1),
    })).optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
