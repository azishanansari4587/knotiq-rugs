// @ts-nocheck
"use server";

import { db } from "@/lib/db";
import { sendCustomInquiryAdminEmail, sendCustomInquiryCustomerEmail } from "@/lib/mail";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText, sanitizePhone, escapeHtml } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

interface InquiryData {
    name: string;
    email: string;
    phone: string;
    clientType: string;
    dimensionType: "standard" | "custom";
    standardSize?: string;
    customWidth?: string;
    customLength?: string;
    colors: string;
    patternVision: string;
    timeline: "standard" | "expedited";
    inspirationImages?: string[];
    source?: string;
}

export async function submitCustomInquiry(data: InquiryData) {
    try {
        const cleanName = sanitizeText(data.name, 100);
        const cleanEmail = sanitizeEmail(data.email);
        const cleanPhone = sanitizePhone(data.phone);
        const cleanClientType = sanitizeText(data.clientType, 50);
        const cleanColors = sanitizeText(data.colors, 200);
        const cleanPatternVision = sanitizeText(data.patternVision, 3000);
        const cleanTimeline = data.timeline === "expedited" ? "expedited" : "standard";

        if (!cleanName || !cleanEmail || !cleanPhone) {
            return {
                success: false,
                message: "Please provide your name, email, and phone number.",
            };
        }

        // Rate limit submissions per email (max 5 per 10 mins)
        const rateLimit = await checkRateLimit(`inquiry_${cleanEmail}`, { maxRequests: 5, windowSeconds: 600 });
        if (!rateLimit.success) {
            return {
                success: false,
                message: `Too many inquiry submissions. Please wait ${rateLimit.resetSeconds}s.`,
            };
        }

        // Process size details based on dimension type
        let sizeDetails: string;
        if (data.dimensionType === "standard") {
            sizeDetails = sanitizeText(data.standardSize || "", 50);
        } else {
            const width = parseFloat(data.customWidth || "0");
            const length = parseFloat(data.customLength || "0");
            sizeDetails = `${width} ft × ${length} ft`;
        }

        // Create inquiry in database
        const inquiry = await db.customInquiry.create({
            data: {
                name: cleanName,
                email: cleanEmail,
                phone: cleanPhone,
                clientType: cleanClientType,
                dimensionType: data.dimensionType,
                standardSize: data.dimensionType === "standard" ? sizeDetails : null,
                customWidth: data.dimensionType === "custom" && data.customWidth
                    ? parseFloat(data.customWidth)
                    : null,
                customLength: data.dimensionType === "custom" && data.customLength
                    ? parseFloat(data.customLength)
                    : null,
                colors: cleanColors,
                patternVision: cleanPatternVision,
                timeline: cleanTimeline,
                inspirationImages: Array.isArray(data.inspirationImages) ? data.inspirationImages.slice(0, 10) : [],
                status: "PENDING",
                source: data.source ? sanitizeText(data.source, 100) : "DIRECT",
            },
        });

        // Send confirmation email to customer
        try {
            await sendCustomInquiryCustomerEmail({
                name: escapeHtml(cleanName),
                email: cleanEmail,
                sizeDetails: escapeHtml(sizeDetails),
            });
        } catch (mailErr) {
            console.error("Failed to send customer confirmation email:", mailErr);
        }

        // Send notification email to company mail (info@knotiqrugs.com)
        try {
            await sendCustomInquiryAdminEmail({
                inquiryId: inquiry.id,
                name: escapeHtml(cleanName),
                email: escapeHtml(cleanEmail),
                phone: escapeHtml(cleanPhone),
                clientType: escapeHtml(cleanClientType),
                dimensionType: data.dimensionType,
                sizeDetails: escapeHtml(sizeDetails),
                colors: escapeHtml(cleanColors),
                patternVision: escapeHtml(cleanPatternVision),
                timeline: cleanTimeline,
                inspirationImages: Array.isArray(data.inspirationImages) ? data.inspirationImages.slice(0, 10) : [],
            });
        } catch (adminMailErr) {
            console.error("Failed to send admin custom inquiry notification:", adminMailErr);
        }

        return {
            success: true,
            message: "Inquiry submitted successfully! We'll contact you within 24 hours.",
            inquiryId: inquiry.id,
        };
    } catch (error) {
        console.error("Error creating custom inquiry:", error);
        return {
            success: false,
            message: "Failed to submit inquiry. Please try again or contact us directly.",
        };
    }
}

// Action to get all inquiries (Admin only)
export async function getCustomInquiries() {
    try {
        await requireAdmin();

        const inquiries = await db.customInquiry.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return {
            success: true,
            data: inquiries,
        };
    } catch (error: any) {
        console.error("Error fetching inquiries:", error);
        return {
            success: false,
            message: error?.message || "Failed to fetch inquiries",
            data: [],
        };
    }
}

// Action to update inquiry status (Admin only)
export async function updateInquiryStatus(
    inquiryId: string,
    status: "PENDING" | "CONTACTED" | "QUOTED" | "APPROVED" | "IN_PRODUCTION" | "COMPLETED" | "CANCELLED"
) {
    try {
        await requireAdmin();

        const cleanId = sanitizeText(inquiryId, 100);
        const inquiry = await db.customInquiry.update({
            where: { id: cleanId },
            data: { status },
        });

        return {
            success: true,
            message: "Status updated successfully",
            data: inquiry,
        };
    } catch (error: any) {
        console.error("Error updating inquiry status:", error);
        return {
            success: false,
            message: error?.message || "Failed to update status",
        };
    }
}
