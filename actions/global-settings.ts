"use server";

import { db } from "@/lib/db";
import { unstable_cache } from "next/cache";

/**
 * Centralized Global Settings Fetcher with Caching
 * Revalidates every 60 seconds and can be manually revalidated via tag
 */
export const getGlobalSettings = unstable_cache(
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
                },
            });

            // Return default values if settings don't exist
            return settings || {
                isPriceVisible: true,
                storeName: "Knotiq Rugs",
                supportEmail: "info@knotiqrugs.com",
                supportPhone: "+971 544829117",
                socialLinks: null,
            };
        } catch (error) {
            console.error("Error fetching global settings:", error);
            // Return safe defaults on error
            return {
                isPriceVisible: true,
                storeName: "Knotiq Rugs",
                supportEmail: "info@knotiqrugs.com",
                supportPhone: "+971 544829117",
                socialLinks: null,
            };
        }
    },
    ["global-settings"], // Cache key
    {
        revalidate: 86400, // Revalidate every 24 hours (on-demand revalidated via 'settings' tag)
        tags: ["settings"], // Tag for manual revalidation
    }
);

/**
 * Quick helper to check if prices should be visible
 */
export async function isPriceVisible(): Promise<boolean> {
    const settings = await getGlobalSettings();
    return settings.isPriceVisible;
}
