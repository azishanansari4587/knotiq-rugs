"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { sendWholesaleInquiryNotification } from "@/lib/mail";
import { getCurrentSession, requireAdmin } from "@/lib/auth-session";

/**
 * Create a new wholesale inquiry (B2B quote request)
 */
export async function createWholesaleInquiry(formData: {
    items: Array<{
        productId: string;
        productName: string;
        productImage?: string | null;
        variantId?: string;
        size?: string;
        color?: string;
        quantity: number;
        basePrice: number;
    }>;
    notes?: string;
}) {
    try {
        const session = await getCurrentSession();
        const userId = session?.userId;

        if (!userId) {
            return { success: false, error: "Please login to request a quote" };
        }

        // Fetch user info
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
            },
        });

        if (!user) {
            return { success: false, error: "User not found" };
        }

        // Create wholesale inquiry
        const inquiry = await db.wholesaleInquiry.create({
            data: {
                userId,
                items: formData.items,
                userInfo: {
                    name: `${user.firstName} ${user.lastName || ""}`.trim(),
                    email: user.email,
                    phone: user.phone || "Not provided",
                },
                notes: formData.notes || null,
                status: "PENDING",
            },
        });

        // Clear cart after inquiry submission
        await db.cartItem.deleteMany({
            where: {
                cart: {
                    userId,
                },
            },
        });

        // Send email notification to company mail (info@knotiqrugs.com)
        try {
            await sendWholesaleInquiryNotification({
                inquiryId: inquiry.id,
                userName: `${user.firstName} ${user.lastName || ""}`.trim(),
                userEmail: user.email,
                userPhone: user.phone || undefined,
                items: formData.items,
                notes: formData.notes,
            });
        } catch (mailErr) {
            console.error("Failed to send wholesale inquiry notification email:", mailErr);
        }

        revalidatePath("/cart");
        revalidatePath("/admin/inquiries");

        return {
            success: true,
            inquiryId: inquiry.id,
            message: "Quote request submitted successfully! Our team will contact you soon.",
        };
    } catch (error) {
        console.error("Error creating wholesale inquiry:", error);
        return {
            success: false,
            error: "Failed to submit quote request. Please try again.",
        };
    }
}

/**
 * Get all wholesale inquiries (Admin only)
 */
export async function getWholesaleInquiries() {
    await requireAdmin();
    try {
        const inquiries = await db.wholesaleInquiry.findMany({
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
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
 * Get user's own wholesale inquiries
 */
export async function getMyWholesaleInquiries() {
    try {
        const session = await getCurrentSession();
        const userId = session?.userId;

        if (!userId) {
            return [];
        }

        const inquiries = await db.wholesaleInquiry.findMany({
            where: {
                userId,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return inquiries;
    } catch (error) {
        console.error("Error fetching user inquiries:", error);
        return [];
    }
}

/**
 * Update wholesale inquiry status (Admin only)
 */
export async function updateWholesaleInquiryStatus(
    inquiryId: string,
    status: "PENDING" | "REVIEWED" | "QUOTED" | "ACCEPTED" | "REJECTED",
    adminNotes?: string
) {
    try {
        await requireAdmin();
        await db.wholesaleInquiry.update({
            where: { id: inquiryId },
            data: {
                status,
                adminNotes: adminNotes || null,
                updatedAt: new Date(),
            },
        });

        revalidatePath("/admin/inquiries");

        return { success: true, message: "Inquiry status updated successfully" };
    } catch (error) {
        console.error("Error updating inquiry status:", error);
        return { success: false, error: "Failed to update inquiry status" };
    }
}

/**
 * Get single wholesale inquiry by ID
 */
export async function getWholesaleInquiryById(inquiryId: string) {
    try {
        const session = await getCurrentSession();
        if (!session) return null;

        const inquiry = await db.wholesaleInquiry.findUnique({
            where: { id: inquiryId },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        });

        if (!inquiry) return null;

        // Prevent IDOR: allow only ADMIN or the inquiry creator
        if (session.role !== "ADMIN" && inquiry.userId !== session.userId) {
            return null;
        }

        return inquiry;
    } catch (error) {
        console.error("Error fetching inquiry:", error);
        return null;
    }
}

/**
 * Delete wholesale inquiry (Admin only)
 */
export async function deleteWholesaleInquiry(inquiryId: string) {
    try {
        await requireAdmin();
        await db.wholesaleInquiry.delete({
            where: { id: inquiryId },
        });

        revalidatePath("/admin/inquiries");

        return { success: true, message: "Inquiry deleted successfully" };
    } catch (error) {
        console.error("Error deleting inquiry:", error);
        return { success: false, error: "Failed to delete inquiry" };
    }
}
