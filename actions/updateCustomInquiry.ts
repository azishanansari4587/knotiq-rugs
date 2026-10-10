"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeText } from "@/lib/sanitize";

interface UpdateCustomInquiryData {
    status: "PENDING" | "CONTACTED" | "QUOTED" | "APPROVED" | "IN_PRODUCTION" | "COMPLETED" | "CANCELLED";
    quotedPrice: number | null;
    adminNotes: string | null;
}

export async function updateCustomInquiry(
    inquiryId: string,
    data: UpdateCustomInquiryData
) {
    try {
        await requireAdmin();

        if (!inquiryId) {
            return {
                success: false,
                message: "Invalid inquiry ID",
            };
        }

        const cleanId = sanitizeText(inquiryId, 100);

        await db.customInquiry.update({
            where: { id: cleanId },
            data: {
                status: data.status,
                quotedPrice: data.quotedPrice,
                adminNotes: data.adminNotes ? sanitizeText(data.adminNotes, 3000) : null,
            },
        });

        revalidatePath("/admin/custom-inquiries");
        revalidatePath(`/admin/custom-inquiries/${cleanId}`);

        return {
            success: true,
            message: "Inquiry updated successfully",
        };
    } catch (error) {
        console.error("Error updating custom inquiry:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to update inquiry",
        };
    }
}
