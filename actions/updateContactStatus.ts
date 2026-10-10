"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeText } from "@/lib/sanitize";

export async function updateContactStatus(
    inquiryId: string,
    status: "UNREAD" | "READ" | "REPLIED"
) {
    try {
        await requireAdmin();

        if (!inquiryId || !status) {
            return {
                success: false,
                message: "Invalid parameters",
            };
        }

        const cleanId = sanitizeText(inquiryId, 100);

        await db.contactInquiry.update({
            where: { id: cleanId },
            data: { status },
        });

        revalidatePath("/admin/contact");
        revalidatePath(`/admin/contact/${cleanId}`);

        return {
            success: true,
            message: `Status updated to ${status}`,
        };
    } catch (error) {
        console.error("Error updating contact status:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to update status",
        };
    }
}
