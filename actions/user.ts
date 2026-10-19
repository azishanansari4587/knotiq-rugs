"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getCurrentSession, clearSessionCookie } from "@/lib/auth-session";

/**
 * Get the current authenticated user from cryptographically verified session
 */
async function getCurrentUser() {
    const session = await getCurrentSession();
    if (!session?.userId) {
        return null;
    }

    const userId = session.userId;

    const user = await (db.user as any).findUnique({
        where: { id: userId },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            tradeStatus: true,
            tradeRole: true,
            emailVerified: true,
            createdAt: true,
        },
    });

    return user;
}

/**
 * Get user profile data
 */
export async function getUserProfile() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        return {
            success: true,
            data: user,
        };
    } catch (error) {
        console.error("Get user profile error:", error);
        return {
            success: false,
            error: "Failed to fetch profile",
        };
    }
}

/**
 * Update user profile
 */
export async function updateUserProfile(data: {
    firstName: string;
    lastName: string;
}) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        // Validate input
        if (!data.firstName || !data.lastName) {
            return {
                success: false,
                error: "First name and last name are required",
            };
        }

        // Update user
        await db.user.update({
            where: { id: user.id },
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
            },
        });

        revalidatePath("/");

        return {
            success: true,
            message: "Profile updated successfully",
        };
    } catch (error) {
        console.error("Update user profile error:", error);
        return {
            success: false,
            error: "Failed to update profile",
        };
    }
}

/**
 * Logout user
 */
export async function logoutUser() {
    try {
        await clearSessionCookie();
        revalidatePath("/");

        return {
            success: true,
            message: "Logged out successfully",
        };
    } catch (error) {
        console.error("Logout error:", error);
        return {
            success: false,
            error: "Failed to logout",
        };
    }
}
