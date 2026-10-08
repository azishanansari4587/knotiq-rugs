import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

/**
 * Cached helper to fetch global settings
 * Revalidates every hour
 */
export const getCachedSettings = unstable_cache(
    async () => {
        const settings = await db.settings.findUnique({
            where: { id: "settings" },
            select: {
                isPriceVisible: true,
                storeName: true,
                supportEmail: true,
                supportPhone: true,
                socialLinks: true,
                heroTitle: true,
                heroDescription: true,
                heroImages: true,
                heroButtonEnabled: true,
                heroButtonText: true,
                heroButtonUrl: true,
                announcementEnabled: true,
                announcementText: true,
            },
        });
        return settings;
    },
    ["global-settings"],
    {
        revalidate: 3600, // 1 hour
        tags: ["settings"],
    }
);

/**
 * Cached helper to fetch all categories (for navigation)
 * Revalidates every hour
 */
export const getCachedCategories = unstable_cache(
    async () => {
        const categories = await (db.category as any).findMany({
            select: {
                id: true,
                name: true,
                slug: true,
                imageUrl: true,
            },
            orderBy: [
                { sortOrder: "asc" },
                { name: "asc" },
            ],
        });
        return categories;
    },
    ["all-categories"],
    {
        revalidate: 3600,
        tags: ["categories"],
    }
);
