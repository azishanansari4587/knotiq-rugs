"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";

// Get settings (create default if doesn't exist)
export async function getSettings() {
    try {
        let settings = await db.settings.findUnique({
            where: { id: "settings" },
        });

        // If no settings exist, create default
        if (!settings) {
            settings = await db.settings.create({
                data: {
                    id: "settings",
                    // Default values dena achi practice hai taaki null error na aaye
                    shippingCost: 0,
                    taxRate: 0,
                    freeShippingThreshold: 0
                },
            });
        }

        // 👇 FIX: Decimal Objects ko Number mein convert karo
        // Prisma 'Decimal' return karta hai jo Client Component ko pasand nahi
        const plainSettings = {
            ...settings,
            shippingCost: settings.shippingCost ? Number(settings.shippingCost) : 0,
            taxRate: settings.taxRate ? Number(settings.taxRate) : 0,
            freeShippingThreshold: settings.freeShippingThreshold ? Number(settings.freeShippingThreshold) : 0,
        };

        return {
            success: true,
            data: plainSettings,
        };
    } catch (error) {
        console.error("Error fetching settings:", error);
        return {
            success: false,
            message: "Failed to fetch settings",
            data: null,
        };
    }
}

// Update general settings
export async function updateGeneralSettings(formData: {
    storeName: string;
    supportEmail: string;
    supportPhone: string;
    isPriceVisible?: boolean;
    socialLinks?: {
        facebook?: { enabled: boolean; url: string };
        instagram?: { enabled: boolean; url: string };
        whatsapp?: { enabled: boolean; url: string };
        twitter?: { enabled: boolean; url: string };
        youtube?: { enabled: boolean; url: string };
    };
}) {
    try {
        await db.settings.upsert({
            where: { id: "settings" },
            update: {
                storeName: formData.storeName,
                supportEmail: formData.supportEmail,
                supportPhone: formData.supportPhone,
                ...(formData.isPriceVisible !== undefined && { isPriceVisible: formData.isPriceVisible }),
                ...(formData.socialLinks && { socialLinks: formData.socialLinks }),
            },
            create: {
                id: "settings",
                storeName: formData.storeName,
                supportEmail: formData.supportEmail,
                supportPhone: formData.supportPhone,
                isPriceVisible: formData.isPriceVisible ?? true,
                socialLinks: formData.socialLinks ?? {},
            },
        });

        // Revalidate entire site layout and settings cache
        revalidatePath("/", "layout");
        revalidateTag("settings", "default");

        return {
            success: true,
            message: "General settings updated successfully",
        };
    } catch (error) {
        console.error("Error updating general settings:", error);
        return {
            success: false,
            message: "Failed to update general settings",
        };
    }
}

// Update shipping & tax settings
export async function updateShippingSettings(formData: {
    shippingCost: number;
    taxRate: number;
    freeShippingThreshold: number;
}) {
    try {
        await db.settings.upsert({
            where: { id: "settings" },
            update: {
                shippingCost: formData.shippingCost,
                taxRate: formData.taxRate,
                freeShippingThreshold: formData.freeShippingThreshold,
            },
            create: {
                id: "settings",
                shippingCost: formData.shippingCost,
                taxRate: formData.taxRate,
                freeShippingThreshold: formData.freeShippingThreshold,
            },
        });

        revalidatePath("/admin/settings");

        return {
            success: true,
            message: "Shipping settings updated successfully",
        };
    } catch (error) {
        console.error("Error updating shipping settings:", error);
        return {
            success: false,
            message: "Failed to update shipping settings",
        };
    }
}

// Update storefront settings
export async function updateStorefrontSettings(formData: {
    announcementText: string | null;
    announcementEnabled: boolean;
    heroImageUrl: string | null;
    heroImages: string[];
    heroTitle: string | null;
    heroDescription: string | null;
    heroButtonText: string | null;
    heroButtonUrl: string | null;
    heroButtonEnabled: boolean;

}) {
    // 1. FormData se Images ka array nikalo
    // Note: Ensure kar lena ki tumhara logic array return kar rha h
    const heroImagesArray = formData.heroImages || [];
    try {
        await db.settings.upsert({
            where: { id: "settings" },
            update: {
                announcementText: formData.announcementText,
                announcementEnabled: formData.announcementEnabled,
                heroImageUrl: formData.heroImageUrl,
                // 👇 FIX: Array ko String mein convert karke bhejo
                heroImages: JSON.stringify(heroImagesArray),
                // heroImages: formData.heroImages, // Save as JSON array
                heroTitle: formData.heroTitle,
                heroDescription: formData.heroDescription,
                heroButtonText: formData.heroButtonText,
                heroButtonUrl: formData.heroButtonUrl,
                heroButtonEnabled: formData.heroButtonEnabled,
            },
            create: {
                id: "settings",
                announcementText: formData.announcementText,
                announcementEnabled: formData.announcementEnabled,
                heroImageUrl: formData.heroImageUrl,
                heroImages: JSON.stringify(formData.heroImages), heroTitle: formData.heroTitle,
                heroDescription: formData.heroDescription,
                heroButtonText: formData.heroButtonText,
                heroButtonUrl: formData.heroButtonUrl,
                heroButtonEnabled: formData.heroButtonEnabled,
            },
        });

        revalidatePath("/admin/settings");

        return {
            success: true,
            message: "Storefront settings updated successfully",
        };
    } catch (error) {
        console.error("Error updating storefront settings:", error);
        return {
            success: false,
            message: "Failed to update storefront settings",
        };
    }
}
