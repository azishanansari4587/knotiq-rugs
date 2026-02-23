"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

interface CreateCatalogueData {
    title: string;
    description: string;
    coverImage: string;
    pdfUrl: string;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export async function createCatalogue(data: CreateCatalogueData) {
    try {
        if (!data.title || !data.description || !data.coverImage || !data.pdfUrl) {
            return {
                success: false,
                message: "All fields are required",
            };
        }

        await db.catalogue.create({
            data: {
                title: data.title,
                description: data.description,
                coverImage: data.coverImage,
                pdfUrl: data.pdfUrl,
                status: data.status,
            },
        });

        revalidatePath("/admin/catalogues");
        revalidatePath("/catalogues");

        return {
            success: true,
            message: "Catalogue created successfully",
        };
    } catch (error) {
        console.error("Error creating catalogue:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to create catalogue",
        };
    }
}

export async function requestCatalogue(formData: FormData) {
    try {
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;
        const catalogueId = formData.get("catalogueId") as string;

        if (!name || !email || !phone || !catalogueId) {
            return {
                success: false,
                message: "All fields are required",
            };
        }

        await db.catalogueRequest.create({
            data: {
                name,
                email,
                phone,
                catalogueId,
            },
        });

        revalidatePath("/admin/catalogues/requests");

        return {
            success: true,
            message: "Thank you! Our team will send the catalogue to your email shortly.",
        };
    } catch (error) {
        console.error("Error requesting catalogue:", error);
        return {
            success: false,
            message: "Failed to submit request. Please try again.",
        };
    }
}

export async function updateRequestStatus(requestId: string, status: string) {
    try {
        await db.catalogueRequest.update({
            where: { id: requestId },
            data: { status },
        });

        revalidatePath("/admin/catalogues/requests");

        return {
            success: true,
            message: "Request status updated",
        };
    } catch (error) {
        console.error("Error updating request status:", error);
        return {
            success: false,
            message: "Failed to update status",
        };
    }
}
