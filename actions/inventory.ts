"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";

export async function updateInventory(variantId: string, newStock: number) {
    // Assert administrator authorization
    await requireAdmin();

    try {
        // Validate input
        if (!variantId || typeof newStock !== "number" || newStock < 0) {
            return {
                success: false,
                message: "Invalid input. Stock must be a non-negative number.",
            };
        }

        // Update the variant stock
        await db.productVariant.update({
            where: { id: variantId },
            data: { stock: newStock },
        });

        // Revalidate the inventory page to show updated data
        revalidatePath("/admin/inventory");

        return {
            success: true,
            message: "Stock updated successfully",
        };
    } catch (error) {
        console.error("Error updating inventory:", error);
        return {
            success: false,
            message: "Failed to update stock. Please try again.",
        };
    }
}
