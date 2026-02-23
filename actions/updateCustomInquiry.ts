"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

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
        if (!inquiryId) {
            return {
                success: false,
                message: "Invalid inquiry ID",
            };
        }

        await db.customInquiry.update({
            where: { id: inquiryId },
            data: {
                status: data.status,
                quotedPrice: data.quotedPrice,
                adminNotes: data.adminNotes,
            },
        });

        revalidatePath("/admin/custom-inquiries");
        revalidatePath(`/admin/custom-inquiries/${inquiryId}`);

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
