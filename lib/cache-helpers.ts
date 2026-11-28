import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

const DEFAULT_SETTINGS = {
    isPriceVisible: true,
    storeName: "Knotiq Rugs",
    supportEmail: "info@knotiqrugs.com",
    supportPhone: "+971 544829117",
    socialLinks: null,
    heroTitle: "Handcrafted Luxury Wool Rugs",
    heroDescription: "Every piece tells a story of heritage, hand-knotted to perfection for the modern home.",
    heroImages: [],
    heroButtonEnabled: true,
    heroButtonText: "Explore Collection",
    heroButtonUrl: "/collections",
    announcementEnabled: false,
    announcementText: "",
};

/**
 * Cached helper to fetch global settings
 * Revalidates every hour
 */
export const getCachedSettings = unstable_cache(
    async () => {
        try {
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
            return settings || DEFAULT_SETTINGS;
        } catch (error) {
            console.error("[Cache-Helper] Database unreachable, using fallback settings:", error);
            return DEFAULT_SETTINGS;
        }
    },
    ["global-settings"],
    {
        revalidate: 86400, // 24 hours ISR (refreshed on-demand via tag 'settings')
        tags: ["settings"],
    }
);

/**
 * Cached helper to fetch all categories (for navigation)
 * Revalidates every 24 hours (refreshed on-demand via tag 'categories')
 */
export const getCachedCategories = unstable_cache(
    async () => {
        try {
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
            return categories || [];
        } catch (error) {
            console.error("[Cache-Helper] Database unreachable, returning empty categories:", error);
            return [];
        }
    },
    ["all-categories"],
    {
        revalidate: 86400,
        tags: ["categories"],
    }
);

