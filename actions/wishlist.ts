"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth-session";

/**
 * Get the current authenticated user from cryptographically verified session
 */
async function getCurrentUser() {
    const session = await getCurrentSession();
    if (!session?.userId) {
        return null;
    }

    const user = await db.user.findUnique({
        where: { id: session.userId },
    });

    return user;
}

/**
 * Toggle wishlist - Add if not exists, Remove if exists
 */
export async function toggleWishlistAction(productId: string) {
    try {
        // 1. Check authentication
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage wishlist",
                requiresAuth: true,
            };
        }

        // 2. Check if product exists in wishlist
        const existingWishlistItem = await db.wishlist.findUnique({
            where: {
                userId_productId: {
                    userId: user.id,
                    productId: productId,
                },
            },
        });

        let isAdded = false;
        let message = "";

        if (existingWishlistItem) {
            // Remove from wishlist
            await db.wishlist.delete({
                where: {
                    id: existingWishlistItem.id,
                },
            });
            isAdded = false;
            message = "Removed from wishlist";
        } else {
            // Add to wishlist
            await db.wishlist.create({
                data: {
                    userId: user.id,
                    productId: productId,
                },
            });
            isAdded = true;
            message = "Added to wishlist";
        }

        // 3. Revalidate wishlist page
        revalidatePath("/wishlist");
        revalidatePath(`/product/${productId}`);

        return {
            success: true,
            isAdded,
            message,
        };
    } catch (error) {
        console.error("Toggle wishlist error:", error);
        return {
            success: false,
            error: "Failed to update wishlist. Please try again.",
        };
    }
}

/**
 * Check if a product is in the user's wishlist
 */
export async function isInWishlist(productId: string) {
    try {
        const user = await getCurrentUser();
        if (!user) return false;

        const wishlistItem = await db.wishlist.findUnique({
            where: {
                userId_productId: {
                    userId: user.id,
                    productId: productId,
                },
            },
        });

        return !!wishlistItem;
    } catch (error) {
        console.error("Check wishlist error:", error);
        return false;
    }
}

/**
 * Get all wishlist items for the current user
 */
export async function getWishlistItems() {
    try {
        const user = await getCurrentUser();
        if (!user) return [];

        const wishlistItems = await db.wishlist.findMany({
            where: { userId: user.id },
            include: {
                product: {
                    include: {
                        images: {
                            orderBy: { isMain: 'desc' },
                            take: 1,
                        },
                        variants: {
                            take: 1,
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return wishlistItems;
    } catch (error) {
        console.error("Get wishlist items error:", error);
        return [];
    }
}

/**
 * Remove item from wishlist
 */
export async function removeFromWishlistAction(productId: string) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return {
                success: false,
                error: "Please login to manage wishlist",
            };
        }

        await db.wishlist.deleteMany({
            where: {
                userId: user.id,
                productId: productId,
            },
        });

        revalidatePath("/wishlist");

        return {
            success: true,
            message: "Removed from wishlist",
        };
    } catch (error) {
        console.error("Remove from wishlist error:", error);
        return {
            success: false,
            error: "Failed to remove from wishlist",
        };
    }
}
