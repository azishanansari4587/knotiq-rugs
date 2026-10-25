"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

interface CreateCatalogueData {
    title: string;
    description: string;
    coverImage: string;
    pdfUrl: string;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export async function createCatalogue(data: CreateCatalogueData) {
    try {
        await requireAdmin();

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
        const name = sanitizeText(formData.get("name") as string, 100);
        const email = sanitizeEmail(formData.get("email") as string);
        const phone = sanitizePhone(formData.get("phone") as string);
        const catalogueId = sanitizeText(formData.get("catalogueId") as string, 100);

        if (!name || !email || !phone || !catalogueId) {
            return {
                success: false,
                message: "All fields are required",
            };
        }

        const rateLimit = await checkRateLimit(`catalogue_req_${email}`, { maxRequests: 5, windowSeconds: 600 });
        if (!rateLimit.success) {
            return {
                success: false,
                message: `Too many requests. Please wait ${rateLimit.resetSeconds}s.`,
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

        // Mirror lead into unified contact inquiries table
        try {
            const names = name.trim().split(" ");
            const firstName = names[0] || name;
            const lastName = names.slice(1).join(" ") || "Client";
            await db.contactInquiry.create({
                data: {
                    firstName,
                    lastName,
                    email,
                    phone: phone || null,
                    inquiryType: "CATALOG_REQUEST",
                    city: "Design Library",
                    state: "Global",
                    message: `Requested Atelier Catalogue: ${catalogueId}`,
                    status: "UNREAD",
                },
            });
        } catch (inquiryErr) {
            console.error("Non-fatal error creating mirror contactInquiry:", inquiryErr);
        }

        revalidatePath("/admin/catalogues/requests");
        revalidatePath("/admin/inquiries");

        return {
            success: true,
            message: "Thank you! Our concierge team has dispatched the digital lookbook to your email.",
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
        await requireAdmin();

        const cleanId = sanitizeText(requestId, 100);
        const cleanStatus = sanitizeText(status, 50);

        await db.catalogueRequest.update({
            where: { id: cleanId },
            data: { status: cleanStatus },
        });

        revalidatePath("/admin/catalogues/requests");

        return {
            success: true,
            message: "Request status updated",
        };
    } catch (error: any) {
        console.error("Error updating request status:", error);
        return {
            success: false,
            message: error?.message || "Failed to update status",
        };
    }
}

export async function deleteCatalogue(id: string) {
    try {
        await requireAdmin();
        const cleanId = sanitizeText(id, 100);
        await db.catalogue.delete({
            where: { id: cleanId },
        });

        revalidatePath("/admin/catalogues");
        revalidatePath("/catalogues");

        return {
            success: true,
            message: "Catalogue deleted successfully",
        };
    } catch (error: any) {
        console.error("Error deleting catalogue:", error);
        return {
            success: false,
            message: error?.message || "Failed to delete catalogue",
        };
    }
}

export async function deleteCatalogues(ids: string[]) {
    try {
        await requireAdmin();
        if (!ids || ids.length === 0) {
            return { success: false, message: "No catalogues selected" };
        }
        await db.catalogue.deleteMany({
            where: { id: { in: ids } },
        });

        revalidatePath("/admin/catalogues");
        revalidatePath("/catalogues");

        return {
            success: true,
            message: `Deleted ${ids.length} catalogues successfully`,
        };
    } catch (error: any) {
        console.error("Error deleting catalogues:", error);
        return {
            success: false,
            message: error?.message || "Failed to delete catalogues",
        };
    }
}
