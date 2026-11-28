/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";

export async function createCollection(formData: FormData) {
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
        await db.collection.create({
            data: {
                name,
                slug,
                description,
                imageUrl,
            },
        });

        revalidatePath("/admin/collections");
        revalidatePath("/collections");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        return { success: true };
    } catch (error) {
        console.error("Failed to create collection:", error);
        return { error: "Failed to create collection" };
    }
}

export async function getCollections() {
    try {
        const collections = await (db.collection as any).findMany({
            orderBy: [
                { sortOrder: "asc" },
                { createdAt: "desc" },
            ],
        });
        return collections;
    } catch (error) {
        console.error("Failed to fetch collections:", error);
        return [];
    }
}

export async function updateCollectionsOrder(items: { id: string; sortOrder: number }[]) {
    try {
        await requireAdmin();
        await db.$transaction(
            items.map((item) =>
                (db.collection as any).update({
                    where: { id: item.id },
                    data: { sortOrder: item.sortOrder },
                })
            )
        );

        revalidatePath("/admin/collections");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to update collections order:", error);
        return { error: "Failed to update collections order" };
    }
}

export async function getCollectionBySlug(slug: string) {
    // 👇 SAFETY CHECK: Agar slug nahi hai, to turant wapas jao
    if (!slug) {
        console.error("❌ Error: getCollectionBySlug called with undefined slug");
        return null;
    }
    try {
        const collection = await (db.collection as any).findUnique({
            where: { slug: slug },
            include: {
                products: {
                    where: { isArchived: false }, // Sirf active products dikhao
                    include: {
                        images: true,   // Card ke liye image chahiye
                        variants: true, // Sizes nikalne ke liye variants chahiye
                        specs: true,    // Quick View Specifications ke liye
                    },
                    orderBy: [
                        { sortOrder: "asc" } as any,
                        { createdAt: "desc" },
                    ],
                },
            },
        });

        if (!collection) return null;

        return collection;
    } catch (error) {
        console.error("Error fetching collection:", error);
        return null;
    }
}

export async function deleteCollection(id: string) {
    try {
        await requireAdmin();
        await db.collection.delete({
            where: { id },
        });
        revalidatePath("/admin/collections");
        revalidatePath("/collections");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete collection:", error);
        return { error: "Failed to delete collection" };
    }
}

export async function updateCollection(id: string, formData: FormData) {
    await requireAdmin();
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const imageUrl = formData.get("imageUrl") as string;

    if (!name) {
        return { error: "Name is required" };
    }

    try {
        await db.collection.update({
            where: { id },
            data: {
                name,
                description,
                imageUrl,
            },
        });

        revalidatePath("/admin/collections");
        revalidatePath(`/admin/collections/${id}`);
        revalidatePath("/collections");
        revalidatePath("/");
        revalidatePath("/sitemap.xml");
        return { success: true };
    } catch (error) {
        console.error("Failed to update collection:", error);
        return { error: "Failed to update collection" };
    }
}
