"use server";

import { db } from "@/lib/db";
import { sanitizeEmail, sanitizeText, sanitizePhone, escapeHtml } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";
import { sendMail } from "@/lib/mail";

export interface WholesaleLeadFormData {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  country: string;
  businessType: string;
  productInterest?: string;
  estimatedQty?: string;
  targetMarkets?: string;
  message: string;
  honeypot?: string; // Spam defense trap
}

export interface WholesaleLeadResponse {
  success: boolean;
  message: string;
  leadId?: string;
}

export async function submitWholesaleLead(
  formData: WholesaleLeadFormData
): Promise<WholesaleLeadResponse> {
  try {
    // 1. Honeypot check (Bots that fill hidden fields are rejected silently)
    if (formData.honeypot && formData.honeypot.trim().length > 0) {
      return {
        success: true,
        message: "Thank you for your commercial inquiry. Our export team will connect with you.",
      };
    }

    // 2. Sanitize all inputs
    const cleanEmail = sanitizeEmail(formData.email);
    const cleanCompany = sanitizeText(formData.companyName, 120);
    const cleanName = sanitizeText(formData.contactName, 80);
    const cleanPhone = formData.phone ? sanitizePhone(formData.phone) : null;
    const cleanCountry = sanitizeText(formData.country, 80);
    const cleanBusinessType = sanitizeText(formData.businessType, 80);
    const cleanProductInterest = formData.productInterest
      ? sanitizeText(formData.productInterest, 100)
      : "Full Collection / Multiple Types";
    const cleanEstimatedQty = formData.estimatedQty
      ? sanitizeText(formData.estimatedQty, 80)
      : "Not Specified";
    const cleanTargetMarkets = formData.targetMarkets
      ? sanitizeText(formData.targetMarkets, 150)
      : "Global Export";
    const cleanMessage = sanitizeText(formData.message, 3000);

    // 3. Validation
    if (!cleanEmail || !cleanCompany || !cleanName || !cleanCountry || !cleanBusinessType || !cleanMessage) {
      return {
        success: false,
        message: "Please fill in all required fields (Company, Name, Email, Country, Business Type, and Message).",
      };
    }

    // 4. Rate Limiting: Max 5 inquiries per email address every 10 minutes
    const rateLimit = await checkRateLimit(`wholesale_lead_${cleanEmail}`, {
      maxRequests: 5,
      windowSeconds: 600,
    });
    if (!rateLimit.success) {
      return {
        success: false,
        message: `Too many submissions. Please wait ${rateLimit.resetSeconds}s before submitting again.`,
      };
    }

    // 5. Structure payload into db.contactInquiry with inquiryType: "WHOLESALE_LEAD"
    // This allows unified CRM inbox integration without risky schema migrations
    const structuredMessage = [
      `--- B2B WHOLESALE INQUIRY ---`,
      `Company: ${cleanCompany}`,
      `Contact Name: ${cleanName}`,
      `Business Type: ${cleanBusinessType}`,
      `Product Interest: ${cleanProductInterest}`,
      `Estimated Quantities: ${cleanEstimatedQty}`,
      `Target Markets: ${cleanTargetMarkets}`,
      `Phone: ${cleanPhone || "Not Provided"}`,
      `Country: ${cleanCountry}`,
      ``,
      `Client Specifications / Project Scope:`,
      cleanMessage,
    ].join("\n");

    const record = await db.contactInquiry.create({
      data: {
        firstName: cleanName,
        lastName: `(${cleanCompany})`,
        email: cleanEmail,
        companyName: cleanCompany,
        phone: cleanPhone,
        inquiryType: "WHOLESALE_LEAD",
        city: cleanCountry,
        state: cleanCountry,
        message: structuredMessage,
        status: "UNREAD",
      },
    });

    // 6. Send Auto-Reply to Guest Prospect
    try {
      await sendMail({
        to: cleanEmail,
        subject: "We have received your wholesale inquiry | Knotiq Rugs Atelier",
        html: `
          <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1c1917; line-height: 1.6;">
            <h2 style="color: #78350f; font-weight: normal; margin-bottom: 8px;">Knotiq Rugs Atelier</h2>
            <p style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c; margin-top: 0;">Bhadohi Master Weavers &amp; Export Atelier</p>
            <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 20px 0;" />
            <p>Dear ${escapeHtml(cleanName)},</p>
            <p>Thank you for inquiring about wholesale manufacturing with Knotiq Rugs on behalf of <strong>${escapeHtml(cleanCompany)}</strong>.</p>
            <p>Our B2B Export Director will review your requirements (<strong>${escapeHtml(cleanProductInterest)}</strong>, ${escapeHtml(cleanEstimatedQty)}) and provide our trade catalog, specification standards, and commercial terms within <strong>24 business hours</strong>.</p>
            <div style="background-color: #fafaf9; border-left: 3px solid #78350f; padding: 12px 16px; margin: 20px 0; font-size: 14px;">
              <strong>Inquiry Reference:</strong> ${record.id}<br />
              <strong>Primary Contact:</strong> info@knotiqrugs.com | +971 544829117
            </div>
            <p style="font-size: 13px; color: #78716c;">If your inquiry involves custom bespoke strike-offs or private label packaging, please reply directly to this email with your CAD drawings or Pantone references.</p>
            <p style="margin-top: 32px;">Warm regards,<br /><strong>Knotiq Export Operations</strong><br />Bhadohi, Uttar Pradesh, India</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("[WholesaleLead] Auto-reply email failed:", emailErr);
    }

    // 7. Send Admin Notification to info@knotiqrugs.com
    try {
      await sendMail({
        to: "info@knotiqrugs.com",
        subject: `[New B2B Lead] ${cleanCompany} (${cleanCountry}) - ${cleanProductInterest}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; padding: 20px; color: #1c1917;">
            <h3 style="color: #78350f; margin-top: 0;">New Wholesale Lead Submitted</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 6px 0; font-weight: bold; width: 140px;">Company:</td><td>${escapeHtml(cleanCompany)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Contact Name:</td><td>${escapeHtml(cleanName)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Email:</td><td><a href="mailto:${escapeHtml(cleanEmail)}">${escapeHtml(cleanEmail)}</a></td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Phone:</td><td>${escapeHtml(cleanPhone || "N/A")}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Country:</td><td>${escapeHtml(cleanCountry)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Business Type:</td><td>${escapeHtml(cleanBusinessType)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Product Interest:</td><td>${escapeHtml(cleanProductInterest)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Quantities:</td><td>${escapeHtml(cleanEstimatedQty)}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Target Markets:</td><td>${escapeHtml(cleanTargetMarkets)}</td></tr>
            </table>
            <div style="margin-top: 16px; padding: 12px; background: #f5f5f4; border-radius: 4px;">
              <strong>Client Notes:</strong>
              <p style="margin: 8px 0 0 0; white-space: pre-wrap;">${escapeHtml(cleanMessage)}</p>
            </div>
            <p style="font-size: 12px; color: #78716c; margin-top: 20px;">View this inquiry in Admin Leads CRM at /admin/leads?type=wholesale</p>
          </div>
        `,
      });
    } catch (adminErr) {
      console.error("[WholesaleLead] Admin alert email failed:", adminErr);
    }

    return {
      success: true,
      message: "Thank you! Your wholesale inquiry has been submitted. Our export director will review your details and respond within 24 business hours.",
      leadId: record.id,
    };
  } catch (err: unknown) {
    console.error("[submitWholesaleLead] Error:", err);
    return {
      success: false,
      message: "An unexpected error occurred while submitting your inquiry. Please try again or email us directly at info@knotiqrugs.com.",
    };
  }
}

