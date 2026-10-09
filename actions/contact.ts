"use server";

import { db } from "@/lib/db";
import { sendAutoReplyEmail, sendAdminNotification } from "@/lib/mail";

export interface ContactFormData {
    firstName: string;
    lastName: string;
    email: string;
    companyName?: string;
    phone?: string;
    inquiryType: string;
    country?: string;
    city: string;
    state: string;
    message: string;
    hearAboutUs?: string;
}

export async function submitContactForm(data: ContactFormData) {
    try {
        // Validate required fields
        if (!data.firstName || !data.lastName || !data.email || !data.inquiryType || !data.city || !data.state || !data.message) {
            return {
                success: false,
                message: "Please fill in all required fields.",
            };
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            return {
                success: false,
                message: "Please enter a valid email address.",
            };
        }

        // Save inquiry to database
        const formattedState = data.country && !data.state.includes(data.country)
            ? `${data.state}, ${data.country}`
            : data.state;

        const inquiry = await db.contactInquiry.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                companyName: data.companyName || null,
                phone: data.phone || null,
                inquiryType: data.inquiryType,
                city: data.city,
                state: formattedState,
                message: data.message,
                hearAboutUs: data.hearAboutUs || null,
                status: "UNREAD",
            },
        });

        // Send auto-reply email to customer
        const emailResult = await sendAutoReplyEmail({
            userEmail: data.email,
            userName: data.firstName,
        });

        if (!emailResult.success) {
            console.error("Failed to send auto-reply email, but inquiry was saved");
        }

        // Send notification to company admin (info@knotiqrugs.com)
        await sendAdminNotification({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            companyName: data.companyName,
            inquiryType: data.inquiryType,
            city: data.city,
            state: formattedState,
            country: data.country,
            message: data.message,
            hearAboutUs: data.hearAboutUs,
        });

        return {
            success: true,
            message: "Thank you for your message! We'll get back to you within 24 hours.",
            inquiryId: inquiry.id,
        };
    } catch (error) {
        console.error("Error submitting contact form:", error);
        return {
            success: false,
            message: "Something went wrong. Please try again or call us at 972-585-5703.",
        };
    }
}

// Additional action to get all contact inquiries (for admin dashboard)
export async function getContactInquiries() {
    try {
        const inquiries = await db.contactInquiry.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return {
            success: true,
            data: inquiries,
        };
    } catch (error) {
        console.error("Error fetching contact inquiries:", error);
        return {
            success: false,
            message: "Failed to fetch inquiries",
            data: [],
        };
    }
}

// Action to update inquiry status (for admin)
export async function updateContactStatus(
    inquiryId: string,
    status: "UNREAD" | "READ" | "REPLIED"
) {
    try {
        const inquiry = await db.contactInquiry.update({
            where: { id: inquiryId },
            data: { status },
        });

        return {
            success: true,
            message: "Status updated successfully",
            data: inquiry,
        };
    } catch (error) {
        console.error("Error updating contact status:", error);
        return {
            success: false,
            message: "Failed to update status",
        };
    }
}
