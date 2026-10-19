"use server";

import { db, getTradeDb } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { sanitizeEmail, sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { sendTradeApplicationSubmittedEmails } from "@/lib/mail";
import { headers } from "next/headers";
import { z } from "zod";

export const TradeApplicationSchema = z.object({
  track: z.enum(["wholesale", "retail", "designer"]).default("wholesale"),
  companyName: z.string().min(2, "Company name must be at least 2 characters").max(150),
  businessType: z.string().min(2, "Please select or enter your business type").max(100),
  website: z.string().max(250).optional().nullable(),
  country: z.string().min(2, "Country is required").max(100),
  city: z.string().min(2, "City is required").max(100),
  yearsInBusiness: z.string().max(50).optional().nullable(),
  taxId: z.string().max(100).optional().nullable(),
  contactName: z.string().min(2, "Primary contact name is required").max(100),
  contactRole: z.string().min(2, "Job title / role is required").max(100),
  contactEmail: z.string().email("Please enter a valid business email address"),
  contactPhone: z.string().min(6, "Valid phone number is required").max(35),
  categoriesOfInterest: z.array(z.string()).min(1, "Please select at least one product category"),
  estimatedVolume: z.string().min(2, "Please select your projected volume"),
  preferredStyles: z.array(z.string()).optional().default([]),
  customNeeds: z.boolean().default(false),
  targetMarkets: z.string().max(200).optional().nullable(),
  hearAboutUs: z.string().max(100).optional().nullable(),
  notes: z.string().max(2500).optional().nullable(),
  honeypot: z.string().optional().nullable(),
});

export type TradeApplicationInput = z.infer<typeof TradeApplicationSchema>;

export interface TradeApplicationResult {
  success: boolean;
  message?: string;
  applicationId?: string;
  errors?: Record<string, string>;
}

export async function submitTradeApplication(
  rawInput: TradeApplicationInput
): Promise<TradeApplicationResult> {
  try {
    // 1. Honeypot Anti-Spam Check
    if (rawInput.honeypot && rawInput.honeypot.trim().length > 0) {
      console.warn("🛡️ Trade application honeypot triggered. Silently dropping bot submission.");
      return {
        success: true,
        applicationId: "TRD-VERIFY-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
        message: "Application submitted successfully.",
      };
    }

    // 2. Validate with Zod
    const validation = TradeApplicationSchema.safeParse(rawInput);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0]?.toString() || "form";
        fieldErrors[field] = issue.message;
      });
      return {
        success: false,
        message: "Please correct the highlighted fields in the application.",
        errors: fieldErrors,
      };
    }

    const data = validation.data;

    // 3. Rate Limiting (by IP and Email: max 4 submissions per 15 minutes)
    const headerList = await headers();
    const clientIp = getClientIp(headerList);
    const cleanEmail = sanitizeEmail(data.contactEmail);

    const ipLimit = checkRateLimit(`trade_app_ip_${clientIp}`, {
      maxRequests: 4,
      windowSeconds: 900,
    });
    if (!ipLimit.success) {
      return {
        success: false,
        message: `Too many submissions from this location. Please wait ${ipLimit.resetSeconds}s before retrying.`,
      };
    }

    const emailLimit = checkRateLimit(`trade_app_email_${cleanEmail}`, {
      maxRequests: 4,
      windowSeconds: 900,
    });
    if (!emailLimit.success) {
      return {
        success: false,
        message: `An application was recently submitted with this email. Please wait ${emailLimit.resetSeconds}s.`,
      };
    }

    // 4. Sanitize strings for database insertion
    const cleanCompanyName = sanitizeText(data.companyName, 150);
    const cleanBusinessType = sanitizeText(data.businessType, 100);
    const cleanWebsite = data.website ? sanitizeText(data.website, 250) : null;
    const cleanCountry = sanitizeText(data.country, 100);
    const cleanCity = sanitizeText(data.city, 100);
    const cleanYearsInBusiness = data.yearsInBusiness ? sanitizeText(data.yearsInBusiness, 50) : null;
    const cleanTaxId = data.taxId ? sanitizeText(data.taxId, 100) : null;
    const cleanContactName = sanitizeText(data.contactName, 100);
    const cleanContactRole = sanitizeText(data.contactRole, 100);
    const cleanPhone = sanitizePhone(data.contactPhone);
    const cleanEstimatedVolume = sanitizeText(data.estimatedVolume, 80);
    const cleanTargetMarkets = data.targetMarkets ? sanitizeText(data.targetMarkets, 200) : null;
    const cleanHearAboutUs = data.hearAboutUs ? sanitizeText(data.hearAboutUs, 100) : null;
    const cleanNotes = data.notes ? sanitizeText(data.notes, 2500) : null;

    // 5. Determine if an authenticated user submitted this
    const session = await getCurrentSession();
    const loggedInUserId = session?.userId || null;

    const trackEnum =
      data.track === "retail"
        ? "RETAIL"
        : data.track === "designer"
        ? "DESIGNER"
        : "WHOLESALE";

    const prisma = getTradeDb() || db;

    // 6. Save TradeApplication to DB
    const application = await (prisma as any).tradeApplication.create({
      data: {
        track: trackEnum,
        status: "PENDING",
        companyName: cleanCompanyName,
        businessType: cleanBusinessType,
        website: cleanWebsite,
        country: cleanCountry,
        city: cleanCity,
        yearsInBusiness: cleanYearsInBusiness,
        taxId: cleanTaxId,
        contactName: cleanContactName,
        contactRole: cleanContactRole,
        contactEmail: cleanEmail,
        contactPhone: cleanPhone,
        categoriesOfInterest: data.categoriesOfInterest,
        estimatedVolume: cleanEstimatedVolume,
        preferredStyles: data.preferredStyles || [],
        customNeeds: data.customNeeds,
        targetMarkets: cleanTargetMarkets,
        hearAboutUs: cleanHearAboutUs,
        notes: cleanNotes,
        userId: loggedInUserId,
      },
    });

    // 7. Update User tradeStatus to PENDING if logged in
    if (loggedInUserId) {
      await (prisma as any).user.update({
        where: { id: loggedInUserId },
        data: {
          tradeStatus: "PENDING",
          tradeTrack: trackEnum,
        },
      }).catch((err: any) => {
        console.warn("Could not update User tradeStatus:", err);
      });
    }

    // 8. Create Audit Log Entry
    await (prisma as any).tradeAuditLog.create({
      data: {
        entityType: "APPLICATION",
        entityId: application.id,
        action: "SUBMITTED",
        performedBy: cleanEmail,
        note: `New trade application submitted for track ${trackEnum}`,
        newState: {
          companyName: cleanCompanyName,
          track: trackEnum,
          status: "PENDING",
          contactEmail: cleanEmail,
        },
      },
    }).catch((err: any) => {
      console.warn("Could not create trade audit log:", err);
    });

    // 9. Dispatch Transactional Branded Emails
    sendTradeApplicationSubmittedEmails({
      applicationId: application.id,
      track: trackEnum,
      companyName: cleanCompanyName,
      businessType: cleanBusinessType,
      country: cleanCountry,
      city: cleanCity,
      contactName: cleanContactName,
      contactRole: cleanContactRole,
      contactEmail: cleanEmail,
      contactPhone: cleanPhone,
      estimatedVolume: cleanEstimatedVolume,
      categoriesOfInterest: data.categoriesOfInterest,
      notes: cleanNotes,
    }).catch((emailErr) => {
      console.error("Failed to send trade application transactional emails:", emailErr);
    });

    return {
      success: true,
      applicationId: application.id,
      message: "Application submitted successfully.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitTradeApplication:", error);
    return {
      success: false,
      message: error?.message || "An unexpected error occurred while processing your application. Please try again or contact concierge.",
    };
  }
}
