"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function updateContactStatus(
    inquiryId: string,
    status: "UNREAD" | "READ" | "REPLIED"
) {
    try {
        if (!inquiryId || !status) {
            return {
                success: false,
                message: "Invalid parameters",
            };
        }

        await db.contactInquiry.update({
            where: { id: inquiryId },
            data: { status },
        });

        revalidatePath("/admin/contact");
        revalidatePath(`/admin/contact/${inquiryId}`);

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
