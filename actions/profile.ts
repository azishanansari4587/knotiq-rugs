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
 * Get user profile with addresses
 */
export async function getUserProfileWithAddresses() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        const profile = await db.user.findUnique({
            where: { id: user.id },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                image: true,
                role: true,
                emailVerified: true,
                createdAt: true,
                addresses: {
                    orderBy: {
                        isDefault: 'desc',
                    },
                },
            },
        });

        return {
            success: true,
            data: profile,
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
 * Update user profile (personal info)
 */
export async function updateUserProfileInfo(data: {
    firstName: string;
    lastName?: string;
    phone?: string;
    image?: string;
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
        if (!data.firstName?.trim()) {
            return {
                success: false,
                error: "First name is required",
            };
        }

        // Update user
        await db.user.update({
            where: { id: user.id },
            data: {
                firstName: data.firstName.trim(),
                lastName: data.lastName?.trim() || null,
                phone: data.phone?.trim() || null,
                ...(data.image && { image: data.image }),
            },
        });

        revalidatePath("/profile");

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
 * Add new address
 */
export async function addAddress(data: {
    type: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
}) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        // Validate required fields
        if (!data.street || !data.city || !data.state || !data.zipCode || !data.phone) {
            return {
                success: false,
                error: "All address fields are required",
            };
        }

        // If this is set as default, unset other defaults
        if (data.isDefault) {
            await db.address.updateMany({
                where: { userId: user.id },
                data: { isDefault: false },
            });
        }

        // Create new address
        const address = await db.address.create({
            data: {
                userId: user.id,
                type: data.type,
                street: data.street,
                city: data.city,
                state: data.state,
                zipCode: data.zipCode,
                country: data.country,
                phone: data.phone,
                isDefault: data.isDefault,
            },
        });

        revalidatePath("/profile");

        return {
            success: true,
            message: "Address added successfully",
            data: address,
        };
    } catch (error) {
        console.error("Add address error:", error);
        return {
            success: false,
            error: "Failed to add address",
        };
    }
}

/**
 * Update existing address
 */
export async function updateAddress(
    addressId: string,
    data: {
        type: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
        phone: string;
        isDefault: boolean;
    }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        // Verify address belongs to user
        const existingAddress = await db.address.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!existingAddress) {
            return {
                success: false,
                error: "Address not found",
            };
        }

        // If this is set as default, unset other defaults
        if (data.isDefault) {
            await db.address.updateMany({
                where: {
                    userId: user.id,
                    id: { not: addressId },
                },
                data: { isDefault: false },
            });
        }

        // Update address
        await db.address.update({
            where: { id: addressId },
            data: {
                type: data.type,
                street: data.street,
                city: data.city,
                state: data.state,
                zipCode: data.zipCode,
                country: data.country,
                phone: data.phone,
                isDefault: data.isDefault,
            },
        });

        revalidatePath("/profile");

        return {
            success: true,
            message: "Address updated successfully",
        };
    } catch (error) {
        console.error("Update address error:", error);
        return {
            success: false,
            error: "Failed to update address",
        };
    }
}

/**
 * Delete address
 */
export async function deleteAddress(addressId: string) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        // Verify address belongs to user
        const existingAddress = await db.address.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!existingAddress) {
            return {
                success: false,
                error: "Address not found",
            };
        }

        // Delete address
        await db.address.delete({
            where: { id: addressId },
        });

        revalidatePath("/profile");

        return {
            success: true,
            message: "Address deleted successfully",
        };
    } catch (error) {
        console.error("Delete address error:", error);
        return {
            success: false,
            error: "Failed to delete address",
        };
    }
}

/**
 * Set address as default
 */
export async function setDefaultAddress(addressId: string) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return {
                success: false,
                error: "Not authenticated",
            };
        }

        // Verify address belongs to user
        const existingAddress = await db.address.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!existingAddress) {
            return {
                success: false,
                error: "Address not found",
            };
        }

        // Unset all defaults
        await db.address.updateMany({
            where: { userId: user.id },
            data: { isDefault: false },
        });

        // Set this as default
        await db.address.update({
            where: { id: addressId },
            data: { isDefault: true },
        });

        revalidatePath("/profile");

        return {
            success: true,
            message: "Default address updated",
        };
    } catch (error) {
        console.error("Set default address error:", error);
        return {
            success: false,
            error: "Failed to set default address",
        };
    }
}

/**
 * Get user's custom inquiries
 */
export async function getMyCustomInquiries() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return [];
        }

        const inquiries = await db.customInquiry.findMany({
            where: {
                email: user.email, // Custom inquiries are linked by email
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return inquiries;
    } catch (error) {
        console.error("Error fetching custom inquiries:", error);
        return [];
    }
}

/**
 * Get user's wholesale inquiries
 */
export async function getMyWholesaleInquiries() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return [];
        }

        const inquiries = await db.wholesaleInquiry.findMany({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return inquiries;
    } catch (error) {
        console.error("Error fetching wholesale inquiries:", error);
        return [];
    }
}

/**
 * Get user's custom size requests
 */
export async function getMyCustomSizeRequests() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return [];
        }

        // Fetch custom size requests by email with product details
        const requests = await db.customRugRequest.findMany({
            where: {
                email: user.email,
            },
            include: {
                product: {
                    include: {
                        images: {
                            orderBy: { isMain: "desc" },
                            take: 1,
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return requests;
    } catch (error) {
        console.error("Error fetching custom size requests:", error);
        return [];
    }
}
