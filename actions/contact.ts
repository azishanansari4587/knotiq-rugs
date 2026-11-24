"use server";

import { db } from "@/lib/db";
import { sendAutoReplyEmail, sendAdminNotification } from "@/lib/mail";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText, sanitizePhone, escapeHtml } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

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
        const cleanEmail = sanitizeEmail(data.email);
        const cleanFirstName = sanitizeText(data.firstName, 80);
        const cleanLastName = sanitizeText(data.lastName, 80);
        const cleanCompanyName = data.companyName ? sanitizeText(data.companyName, 120) : null;
        const cleanPhone = data.phone ? sanitizePhone(data.phone) : null;
        const cleanInquiryType = sanitizeText(data.inquiryType, 80);
        const cleanCity = sanitizeText(data.city, 80);
        const cleanCountry = data.country ? sanitizeText(data.country, 80) : "";
        const cleanRawState = sanitizeText(data.state, 80);
        const cleanMessage = sanitizeText(data.message, 3000);
        const cleanHearAboutUs = data.hearAboutUs ? sanitizeText(data.hearAboutUs, 120) : null;

        // Validate required fields
        if (!cleanFirstName || !cleanLastName || !cleanEmail || !cleanInquiryType || !cleanCity || !cleanRawState || !cleanMessage) {
            return {
                success: false,
                message: "Please fill in all required fields.",
            };
        }

        // Rate limiting submissions per email (max 5 per 10 minutes)
        const rateLimit = await checkRateLimit(`contact_form_${cleanEmail}`, { maxRequests: 5, windowSeconds: 600 });
        if (!rateLimit.success) {
            return {
                success: false,
                message: `Too many submissions. Please wait ${rateLimit.resetSeconds}s before submitting again.`,
            };
        }

        // Save inquiry to database
        const formattedState = cleanCountry && !cleanRawState.includes(cleanCountry)
            ? `${cleanRawState}, ${cleanCountry}`
            : cleanRawState;

        const inquiry = await db.contactInquiry.create({
            data: {
                firstName: cleanFirstName,
                lastName: cleanLastName,
                email: cleanEmail,
                companyName: cleanCompanyName,
                phone: cleanPhone,
                inquiryType: cleanInquiryType,
                city: cleanCity,
                state: formattedState,
                message: cleanMessage,
                hearAboutUs: cleanHearAboutUs,
                status: "UNREAD",
            },
        });

        // Send auto-reply email to customer (sanitized)
        try {
            await sendAutoReplyEmail({
                userEmail: cleanEmail,
                userName: cleanFirstName,
            });
        } catch (emailErr) {
            console.error("Failed to send auto-reply email, but inquiry was saved:", emailErr);
        }

        // Send notification to company admin with HTML-safe strings
        try {
            await sendAdminNotification({
                firstName: escapeHtml(cleanFirstName),
                lastName: escapeHtml(cleanLastName),
                email: escapeHtml(cleanEmail),
                phone: cleanPhone ? escapeHtml(cleanPhone) : undefined,
                companyName: cleanCompanyName ? escapeHtml(cleanCompanyName) : undefined,
                inquiryType: escapeHtml(cleanInquiryType),
                city: escapeHtml(cleanCity),
                state: escapeHtml(formattedState),
                country: cleanCountry ? escapeHtml(cleanCountry) : undefined,
                message: escapeHtml(cleanMessage),
                hearAboutUs: cleanHearAboutUs ? escapeHtml(cleanHearAboutUs) : undefined,
            });
        } catch (adminErr) {
            console.error("Failed to send admin notification:", adminErr);
        }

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

// Action to get all contact inquiries (Admin only)
export async function getContactInquiries() {
    try {
        await requireAdmin();

        const inquiries = await db.contactInquiry.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return {
            success: true,
            data: inquiries,
        };
    } catch (error: any) {
        console.error("Error fetching contact inquiries:", error);
        return {
            success: false,
            message: error?.message || "Failed to fetch inquiries",
            data: [],
        };
    }
}

// Action to update inquiry status (Admin only)
export async function updateContactStatus(
    inquiryId: string,
    status: "UNREAD" | "READ" | "REPLIED"
) {
    try {
        await requireAdmin();

        const cleanId = sanitizeText(inquiryId, 100);
        const inquiry = await db.contactInquiry.update({
            where: { id: cleanId },
            data: { status },
        });

        return {
            success: true,
            message: "Status updated successfully",
            data: inquiry,
        };
    } catch (error: any) {
        console.error("Error updating contact status:", error);
        return {
            success: false,
            message: error?.message || "Failed to update status",
        };
    }
}

// Action for on-site Catalog / Lookbook download request
export async function requestCatalogDownload(data: {
    name: string;
    email: string;
    country: string;
    phone?: string;
    source?: string;
}) {
    try {
        const cleanName = sanitizeText(data.name, 100);
        const cleanEmail = sanitizeEmail(data.email);
        const cleanCountry = sanitizeText(data.country || "Global", 80);
        const cleanPhone = data.phone ? sanitizePhone(data.phone) : null;
        const cleanSource = data.source ? sanitizeText(data.source, 50) : null;

        if (!cleanName || !cleanEmail) {
            return {
                success: false,
                message: "Please provide your name and email address.",
            };
        }

        const rateLimit = await checkRateLimit(`catalog_download_${cleanEmail}`, { maxRequests: 5, windowSeconds: 600 });
        if (!rateLimit.success) {
            return {
                success: false,
                message: `Too many requests. Please wait ${rateLimit.resetSeconds}s.`,
            };
        }

        const names = cleanName.trim().split(" ");
        const firstName = names[0] || cleanName;
        const lastName = names.slice(1).join(" ") || "Client";

        const message = cleanSource
            ? `[Source: ${cleanSource}] Requested Knotiq Rugs Trade Catalogue & Spec Sheet.`
            : "Requested Knotiq Rugs Atelier Digital Lookbook & Catalog.";

        await db.contactInquiry.create({
            data: {
                firstName,
                lastName,
                email: cleanEmail,
                companyName: cleanSource ? `Source: ${cleanSource}` : null,
                phone: cleanPhone,
                inquiryType: "CATALOG_REQUEST",
                city: cleanCountry,
                state: cleanCountry,
                message,
                hearAboutUs: cleanSource || null,
                status: "UNREAD",
            },
        });

        // Knotiq lookbook URL (hosted on domain / Cloudinary CDN)
        const downloadUrl = "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486516/KnotiqRugs/general/Catalog_Image_d5pvbh.png";

        return {
            success: true,
            message: "Thank you. Your catalog request has been received.",
            downloadUrl,
        };
    } catch (error) {
        console.error("Error in requestCatalogDownload:", error);
        return {
            success: false,
            message: "Unable to process request. Please try again.",
        };
    }
}

export interface SampleSwatchOrderData {
    productId?: string;
    productName: string;
    color?: string;
    clientName: string;
    email: string;
    phone?: string;
    address: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    notes?: string;
}

// Action for PDP 18" x 18" Sample Swatch Orders ($25 refundable credit)
export async function requestSampleSwatchOrder(data: SampleSwatchOrderData) {
    try {
        const cleanProductName = sanitizeText(data.productName, 120);
        const cleanClientName = sanitizeText(data.clientName, 100);
        const cleanEmail = sanitizeEmail(data.email);
        const cleanPhone = data.phone ? sanitizePhone(data.phone) : null;
        const cleanAddress = sanitizeText(data.address, 200);
        const cleanCity = sanitizeText(data.city, 80);
        const cleanState = data.state ? sanitizeText(data.state, 80) : "";
        const cleanPostalCode = sanitizeText(data.postalCode, 40);
        const cleanCountry = sanitizeText(data.country || "United States", 80);
        const cleanColor = data.color ? sanitizeText(data.color, 80) : "Default Colorway";
        const cleanNotes = data.notes ? sanitizeText(data.notes, 500) : "";

        if (!cleanProductName || !cleanClientName || !cleanEmail || !cleanAddress || !cleanCity || !cleanPostalCode) {
            return {
                success: false,
                message: "Please fill in all required shipping and contact fields.",
            };
        }

        const rateLimit = await checkRateLimit(`swatch_order_${cleanEmail}`, { maxRequests: 5, windowSeconds: 600 });
        if (!rateLimit.success) {
            return {
                success: false,
                message: `Too many requests. Please wait ${rateLimit.resetSeconds}s.`,
            };
        }

        const names = cleanClientName.trim().split(" ");
        const firstName = names[0] || cleanClientName;
        const lastName = names.slice(1).join(" ") || "Client";

        const orderDetails = `
SAMPLE SWATCH ORDER (18" x 18" Physical Strike-off)
Product: ${cleanProductName}
Colorway: ${cleanColor}
Product ID: ${data.productId || "N/A"}
Courier Fee: $45 USD (100% credited against bespoke rug purchase)

Delivery Address:
${cleanAddress}
${cleanCity}, ${cleanState} ${cleanPostalCode}
${cleanCountry}
Phone: ${cleanPhone || "Not provided"}

Client Notes: ${cleanNotes || "None"}
        `.trim();

        await db.contactInquiry.create({
            data: {
                firstName,
                lastName,
                email: cleanEmail,
                phone: cleanPhone,
                inquiryType: "SWATCH_ORDER",
                city: cleanCity,
                state: `${cleanState}, ${cleanCountry}`.trim(),
                message: orderDetails,
                status: "UNREAD",
            },
        });

        return {
            success: true,
            message: "Your sample swatch order has been received by our Bhadohi atelier.",
            orderSummary: {
                productName: cleanProductName,
                color: cleanColor,
                address: `${cleanAddress}, ${cleanCity}, ${cleanCountry}`,
            },
        };
    } catch (error) {
        console.error("Error in requestSampleSwatchOrder:", error);
        return {
            success: false,
            message: "Unable to submit swatch order. Please try again or WhatsApp our concierge.",
        };
    }
}

