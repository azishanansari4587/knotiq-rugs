"use server";

import { db } from "@/lib/db";
import { sendCustomInquiryAdminEmail, sendCustomInquiryCustomerEmail } from "@/lib/mail";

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
}

export async function submitCustomInquiry(data: InquiryData) {
    try {
        // Process size details based on dimension type
        let sizeDetails: string;
        if (data.dimensionType === "standard") {
            sizeDetails = data.standardSize || "";
        } else {
            // Combine custom width x length
            sizeDetails = `${data.customWidth} ft × ${data.customLength} ft`;
        }

        // Create inquiry in database
        const inquiry = await db.customInquiry.create({
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                clientType: data.clientType,
                dimensionType: data.dimensionType,
                standardSize: data.dimensionType === "standard" ? data.standardSize : null,
                customWidth: data.dimensionType === "custom" && data.customWidth
                    ? parseFloat(data.customWidth)
                    : null,
                customLength: data.dimensionType === "custom" && data.customLength
                    ? parseFloat(data.customLength)
                    : null,
                colors: data.colors,
                patternVision: data.patternVision,
                timeline: data.timeline,
                inspirationImages: data.inspirationImages || [],
                status: "PENDING",
            },
        });

        // Send confirmation email to customer
        try {
            await sendCustomInquiryCustomerEmail({
                name: data.name,
                email: data.email,
                sizeDetails,
            });
        } catch (mailErr) {
            console.error("Failed to send customer confirmation email:", mailErr);
        }

        // Send notification email to company mail (info@knotiqrugs.com)
        try {
            await sendCustomInquiryAdminEmail({
                inquiryId: inquiry.id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                clientType: data.clientType,
                dimensionType: data.dimensionType,
                sizeDetails,
                colors: data.colors,
                patternVision: data.patternVision,
                timeline: data.timeline,
                inspirationImages: data.inspirationImages || [],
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

// Additional action to get all inquiries (for admin dashboard)
export async function getCustomInquiries() {
    try {
        const inquiries = await db.customInquiry.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return {
            success: true,
            data: inquiries,
        };
    } catch (error) {
        console.error("Error fetching inquiries:", error);
        return {
            success: false,
            message: "Failed to fetch inquiries",
            data: [],
        };
    }
}

// Action to update inquiry status (for admin)
export async function updateInquiryStatus(
    inquiryId: string,
    status: "PENDING" | "CONTACTED" | "QUOTED" | "APPROVED" | "IN_PRODUCTION" | "COMPLETED" | "CANCELLED"
) {
    try {
        const inquiry = await db.customInquiry.update({
            where: { id: inquiryId },
            data: { status },
        });

        return {
            success: true,
            message: "Status updated successfully",
            data: inquiry,
        };
    } catch (error) {
        console.error("Error updating inquiry status:", error);
        return {
            success: false,
            message: "Failed to update status",
        };
    }
}
