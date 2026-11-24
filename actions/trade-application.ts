"use server";

import { db, getTradeDb } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { sanitizeEmail, sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { sendTradeApplicationSubmittedEmails } from "@/lib/mail";
import { headers } from "next/headers";
import crypto from "crypto";
import { z } from "zod";

const UploadedDocSchema = z.object({
  documentType: z.enum([
    "BUSINESS_REGISTRATION",
    "TAX_CERTIFICATE",
    "RESALE_CERTIFICATE",
    "TRADE_LICENSE",
    "PORTFOLIO",
    "OTHER",
  ]),
  fileName: z.string(),
  fileReference: z.string(),
  fileSize: z.number(),
  mimeType: z.string(),
});

const safeWebUrlSchema = z
  .string()
  .max(250)
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (val === undefined || val === null || val === "") return;
    if (val.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "URL cannot be whitespace only.",
      });
      return;
    }
    const trimmed = val.trim();
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid URL protocol. Only http:// or https:// URLs are permitted.",
      });
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Invalid URL protocol. Only http:// or https:// URLs are permitted.",
        });
      }
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid URL starting with http:// or https://",
      });
    }
  })
  .transform((val) => (val && val.trim() ? val.trim() : null))
  .optional()
  .nullable();

const safeInstagramSchema = z
  .string()
  .max(150)
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (val === undefined || val === null || val === "") return;
    if (val.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Instagram handle cannot be whitespace only.",
      });
      return;
    }
    const trimmed = val.trim();
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid Instagram protocol.",
      });
      return;
    }
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid Instagram URL protocol.",
          });
          return;
        }
        const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
        if (host !== "instagram.com" && host !== "instagr.am") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Instagram URL must be on instagram.com.",
          });
          return;
        }
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Instagram URL must include a handle.",
          });
          return;
        }
        const handle = parts[0].replace(/^@/, "");
        if (!/^[a-zA-Z0-9._]+$/.test(handle)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid characters in Instagram handle.",
          });
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please enter a valid Instagram URL or handle.",
        });
      }
      return;
    }
    const cleanHandle = trimmed.replace(/^@/, "");
    if (!/^[a-zA-Z0-9._]+$/.test(cleanHandle)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid Instagram handle. Only letters, numbers, periods and underscores allowed.",
      });
    }
  })
  .transform((val) => {
    if (!val || !val.trim()) return null;
    const trimmed = val.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        const parts = parsed.pathname.split("/").filter(Boolean);
        const handle = parts[0]?.replace(/^@/, "") || "";
        return `https://instagram.com/${handle}`;
      } catch {
        return trimmed;
      }
    }
    const cleanHandle = trimmed.replace(/^@/, "");
    return `https://instagram.com/${cleanHandle}`;
  })
  .optional()
  .nullable();

export const TradeApplicationSchema = z.object({
  track: z.enum(["wholesale", "retail", "designer"]).default("wholesale"),
  // Company & Business Details
  companyName: z.string().min(2, "Company legal name must be at least 2 characters").max(150),
  tradingName: z.string().max(150).optional().nullable(),
  businessType: z.string().min(2, "Please select or enter your business type").max(100),
  registrationNumber: z.string().max(100).optional().nullable(),
  taxId: z.string().max(100).optional().nullable(), // VAT, GST, EIN, or Resale Certificate ID
  website: safeWebUrlSchema,
  instagram: safeInstagramSchema,
  portfolioUrl: safeWebUrlSchema,
  country: z.string().min(2, "Country is required").max(100),
  city: z.string().min(2, "City is required").max(100),
  streetAddress: z.string().max(250).optional().nullable(),
  postalCode: z.string().max(50).optional().nullable(),
  yearsInBusiness: z.string().max(50).optional().nullable(),

  // Primary Contact & Email Verification
  contactName: z.string().min(2, "Primary contact name is required").max(100),
  contactRole: z.string().min(2, "Job title / role is required").max(100),
  contactEmail: z.string().email("Please enter a valid business email address"),
  contactPhone: z.string().min(6, "Valid phone number with country code is required").max(35),
  verificationToken: z.string().min(20, "Email verification is required before submitting your application."),

  // Sourcing & Trade Terms
  categoriesOfInterest: z.array(z.string()).min(1, "Please select at least one product category"),
  estimatedVolume: z.string().min(2, "Please select your projected volume"),
  preferredStyles: z.array(z.string()).optional().default([]),
  customNeeds: z.boolean().default(false),
  targetMarkets: z.string().max(200).optional().nullable(),
  hearAboutUs: z.string().max(100).optional().nullable(),
  notes: z.string().max(2500).optional().nullable(),

  // Trade Terms & Privacy Consent
  acceptTradeTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the Trade Agreement terms to submit.",
  }),
  acceptPrivacyPolicy: z.boolean().refine((val) => val === true, {
    message: "You must accept the Privacy Policy to submit.",
  }),

  // Uploaded Verification Documents
  documents: z.array(UploadedDocSchema).optional().default([]),

  honeypot: z.string().optional().nullable(),
});

export type UploadedDoc = z.infer<typeof UploadedDocSchema>;
export type TradeApplicationInput = z.infer<typeof TradeApplicationSchema>;

export interface TradeApplicationResult {
  success: boolean;
  message?: string;
  applicationId?: string;
  applicationNumber?: string;
  trackingToken?: string;
  errors?: Record<string, string>;
}

/**
 * Generates an enterprise application reference number like "APP-2026-X8K9"
 */
function generateApplicationNumber(): string {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `APP-${year}-${randomPart}`;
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
        applicationId: "TRD-VERIFY-" + crypto.randomBytes(4).toString("hex").toUpperCase(),
        applicationNumber: `APP-${new Date().getFullYear()}-SPAM`,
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
        message: "Please correct the highlighted fields in your application.",
        errors: fieldErrors,
      };
    }

    const data = validation.data;
    const cleanEmail = sanitizeEmail(data.contactEmail);

    // 3. Shared Database Rate Limiting
    let clientIp = "127.0.0.1";
    try {
      const headerList = await headers();
      clientIp = getClientIp(headerList);
    } catch {
      // Running outside request scope (e.g. tests)
    }

    const ipLimit = await checkRateLimit(`trade_app_ip_${clientIp}`, {
      maxRequests: 4,
      windowSeconds: 900,
    });
    if (!ipLimit.success) {
      return {
        success: false,
        message: `Too many submissions from this location. Please wait ${ipLimit.resetSeconds}s before retrying.`,
      };
    }

    const emailLimit = await checkRateLimit(`trade_app_email_${cleanEmail}`, {
      maxRequests: 4,
      windowSeconds: 900,
    });
    if (!emailLimit.success) {
      return {
        success: false,
        message: `An application was recently submitted with this email. Please wait ${emailLimit.resetSeconds}s.`,
      };
    }

    const prisma = getTradeDb() || db;

    // 4. Verify the pre-submission Email Verification Token
    const verifiedIdentifier = `trade_verified_session_${cleanEmail}`;
    const tokenHash = crypto.createHash("sha256").update(data.verificationToken).digest("hex");
    const validVerification = await prisma.verificationToken.findFirst({
      where: {
        identifier: verifiedIdentifier,
        token: tokenHash,
        expires: { gt: new Date() },
      },
    });

    if (!validVerification) {
      return {
        success: false,
        message: "Email verification expired or invalid. Please verify your business email again.",
        errors: { verificationToken: "Please verify your email address before submitting." },
      };
    }

    // Consume the verification token so it cannot be reused
    await prisma.verificationToken.delete({
      where: { id: validVerification.id },
    }).catch(() => {});

    // 5. Duplicate Detection by Email or Tax ID
    const existingActiveApplication = await prisma.tradeApplication.findFirst({
      where: {
        contactEmail: cleanEmail,
        status: { in: ["PENDING", "APPROVED"] },
      },
      select: { id: true, applicationNumber: true, status: true },
    });

    if (existingActiveApplication) {
      return {
        success: false,
        message: `An application (#${existingActiveApplication.applicationNumber || existingActiveApplication.id.slice(0, 8)}) is already under active review or approved for this email address.`,
      };
    }

    if (data.taxId && data.taxId.trim().length > 3) {
      const existingTaxApplication = await prisma.tradeApplication.findFirst({
        where: {
          taxId: data.taxId.trim(),
          status: { in: ["PENDING", "APPROVED"] },
        },
        select: { id: true, applicationNumber: true },
      });
      if (existingTaxApplication) {
        return {
          success: false,
          message: "An active trade account or application already exists with this Tax/VAT/EIN number.",
        };
      }
    }

    // 6. Generate Tracking Token and Application Number
    const applicationNumber = generateApplicationNumber();
    // Tracking token for public "Track My Application" link without login
    const rawTrackingToken = crypto.randomBytes(32).toString("hex");
    const trackingTokenHash = crypto.createHash("sha256").update(rawTrackingToken).digest("hex");

    // 7. Sanitize strings
    const cleanCompanyName = sanitizeText(data.companyName, 150);
    const cleanTradingName = data.tradingName ? sanitizeText(data.tradingName, 150) : null;
    const cleanBusinessType = sanitizeText(data.businessType, 100);
    const cleanRegNumber = data.registrationNumber ? sanitizeText(data.registrationNumber, 100) : null;
    const cleanTaxId = data.taxId ? sanitizeText(data.taxId, 100) : null;
    const cleanWebsite = data.website ? sanitizeText(data.website, 250) : null;
    const cleanInstagram = data.instagram ? sanitizeText(data.instagram, 150) : null;
    const cleanPortfolioUrl = data.portfolioUrl ? sanitizeText(data.portfolioUrl, 250) : null;
    const cleanCountry = sanitizeText(data.country, 100);
    const cleanCity = sanitizeText(data.city, 100);
    const cleanStreet = data.streetAddress ? sanitizeText(data.streetAddress, 250) : null;
    const cleanPostal = data.postalCode ? sanitizeText(data.postalCode, 50) : null;
    const cleanYears = data.yearsInBusiness ? sanitizeText(data.yearsInBusiness, 50) : null;
    const cleanContactName = sanitizeText(data.contactName, 100);
    const cleanContactRole = sanitizeText(data.contactRole, 100);
    const cleanPhone = sanitizePhone(data.contactPhone);
    const cleanVolume = sanitizeText(data.estimatedVolume, 80);
    const cleanNotes = data.notes ? sanitizeText(data.notes, 2500) : null;

    const trackEnum =
      data.track === "retail"
        ? "RETAIL"
        : data.track === "designer"
        ? "DESIGNER"
        : "WHOLESALE";

    const session = await getCurrentSession();
    const loggedInUserId = session?.userId || null;

    // 8. Create Application, Documents, and Audit Log atomically
    const application = await prisma.$transaction(async (tx: any) => {
      const app = await tx.tradeApplication.create({
        data: {
          applicationNumber,
          track: trackEnum,
          status: "PENDING",
          appStatus: "PENDING",
          companyName: cleanCompanyName,
          tradingName: cleanTradingName,
          businessType: cleanBusinessType,
          registrationNumber: cleanRegNumber,
          taxId: cleanTaxId,
          website: cleanWebsite,
          instagram: cleanInstagram,
          portfolioUrl: cleanPortfolioUrl,
          country: cleanCountry,
          city: cleanCity,
          streetAddress: cleanStreet,
          postalCode: cleanPostal,
          yearsInBusiness: cleanYears,
          contactName: cleanContactName,
          contactRole: cleanContactRole,
          contactEmail: cleanEmail,
          contactPhone: cleanPhone,
          emailVerifiedAt: new Date(),
          verificationTokenHash: trackingTokenHash,
          categoriesOfInterest: data.categoriesOfInterest,
          estimatedVolume: cleanVolume,
          preferredStyles: data.preferredStyles || [],
          customNeeds: data.customNeeds,
          targetMarkets: data.targetMarkets ? sanitizeText(data.targetMarkets, 200) : null,
          hearAboutUs: data.hearAboutUs ? sanitizeText(data.hearAboutUs, 100) : null,
          notes: cleanNotes,
          userId: loggedInUserId,
          checklist: {
            emailVerified: true,
            documentsAttached: data.documents.length,
            acceptedTradeTerms: true,
            clientIp,
          },
        },
      });

      // Attach verification documents
      if (data.documents && data.documents.length > 0) {
        for (const doc of data.documents) {
          await tx.tradeApplicationDocument.create({
            data: {
              applicationId: app.id,
              documentType: doc.documentType,
              fileName: sanitizeText(doc.fileName, 200),
              fileUrl: sanitizeText(doc.fileReference, 300),
              fileSize: doc.fileSize,
              mimeType: doc.mimeType,
              status: "UPLOADED",
            },
          });
        }
      }

      // Audit Log
      await tx.tradeAuditLog.create({
        data: {
          entityType: "APPLICATION",
          entityId: app.id,
          action: "SUBMITTED",
          performedBy: cleanEmail,
          note: `New trade application ${applicationNumber} submitted for track ${trackEnum} with ${data.documents.length} document(s). Email verified.`,
          newState: {
            applicationNumber,
            companyName: cleanCompanyName,
            track: trackEnum,
            contactEmail: cleanEmail,
            documentCount: data.documents.length,
          },
        },
      });

      if (loggedInUserId) {
        await tx.user.update({
          where: { id: loggedInUserId },
          data: {
            tradeStatus: "PENDING",
            tradeTrack: trackEnum,
          },
        }).catch(() => {});
      }

      return app;
    });

    // 9. Dispatch Transactional Confirmation Emails with Tracking Link
    const trackingUrl = `https://www.knotiqrugs.com/trade/status?ref=${applicationNumber}&token=${rawTrackingToken}`;

    sendTradeApplicationSubmittedEmails({
      applicationId: application.id,
      applicationNumber,
      trackingUrl,
      track: trackEnum,
      companyName: cleanCompanyName,
      businessType: cleanBusinessType,
      country: cleanCountry,
      city: cleanCity,
      contactName: cleanContactName,
      contactRole: cleanContactRole,
      contactEmail: cleanEmail,
      contactPhone: cleanPhone,
      estimatedVolume: cleanVolume,
      categoriesOfInterest: data.categoriesOfInterest,
      notes: cleanNotes,
    }).catch((emailErr) => {
      console.error("Failed to send trade application transactional emails:", emailErr);
    });

    return {
      success: true,
      applicationId: application.id,
      applicationNumber,
      trackingToken: rawTrackingToken,
      message: "Application submitted successfully.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitTradeApplication:", error);
    return {
      success: false,
      message: error?.message || "An unexpected error occurred while processing your application. Please contact concierge.",
    };
  }
}

/**
 * Public action to retrieve application status without logging in, via tokenized link
 */
export async function getPublicApplicationStatus(applicationNumber: string, token: string) {
  try {
    const cleanNumber = sanitizeText(applicationNumber.trim(), 50);
    const tokenHash = crypto.createHash("sha256").update(token.trim()).digest("hex");

    const prisma = getTradeDb() || db;
    const application = await prisma.tradeApplication.findFirst({
      where: {
        applicationNumber: cleanNumber,
        verificationTokenHash: tokenHash,
      },
      include: {
        documents: {
          select: {
            id: true,
            documentType: true,
            fileName: true,
            fileSize: true,
            status: true,
            uploadedAt: true,
          },
        },
      },
    });

    if (!application) {
      return { success: false, message: "Invalid application reference or security token." };
    }

    return {
      success: true,
      application: {
        applicationNumber: application.applicationNumber,
        companyName: application.companyName,
        track: application.track,
        status: application.appStatus,
        createdAt: application.createdAt.toISOString(),
        emailVerifiedAt: application.emailVerifiedAt?.toISOString() || null,
        reviewedAt: application.reviewedAt?.toISOString() || null,
        adminNotes: application.adminNotes, // Shows info request message if any
        documents: application.documents.map((d: any) => ({
          id: d.id,
          documentType: d.documentType,
          fileName: d.fileName,
          fileSize: d.fileSize,
          status: d.status,
          uploadedAt: d.uploadedAt.toISOString(),
        })),
      },
    };
  } catch (error: any) {
    console.error("❌ Error in getPublicApplicationStatus:", error);
    return { success: false, message: "Could not retrieve application status." };
  }
}

/**
 * Public action for applicants to answer an INFO_REQUESTED inquiry and submit supplementary documents
 */
export async function submitApplicantInfoResponse(
  applicationNumber: string,
  token: string,
  responseNotes: string,
  newDocuments?: Array<{
    documentType: "BUSINESS_REGISTRATION" | "TAX_CERTIFICATE" | "RESALE_CERTIFICATE" | "TRADE_LICENSE" | "PORTFOLIO" | "OTHER";
    fileName: string;
    fileReference: string;
    fileSize: number;
    mimeType: string;
  }>
) {
  try {
    const cleanNumber = sanitizeText(applicationNumber.trim(), 50);
    const tokenHash = crypto.createHash("sha256").update(token.trim()).digest("hex");

    const prisma = getTradeDb() || db;
    const application = await prisma.tradeApplication.findFirst({
      where: {
        applicationNumber: cleanNumber,
        verificationTokenHash: tokenHash,
      },
    });

    if (!application) {
      return { success: false, message: "Invalid application reference or token." };
    }

    if (application.appStatus !== "INFO_REQUESTED") {
      return { success: false, message: "This application is not currently awaiting additional information." };
    }

    const cleanResponse = sanitizeText(responseNotes, 2500);

    await prisma.$transaction(async (tx: any) => {
      await tx.tradeApplication.update({
        where: { id: application.id },
        data: {
          appStatus: "UNDER_REVIEW",
          status: "PENDING",
          notes: application.notes
            ? `${application.notes}\n\n[Applicant Update ${new Date().toISOString().split("T")[0]}]: ${cleanResponse}`
            : cleanResponse,
        },
      });

      if (newDocuments && newDocuments.length > 0) {
        for (const doc of newDocuments) {
          await tx.tradeApplicationDocument.create({
            data: {
              applicationId: application.id,
              documentType: doc.documentType,
              fileName: sanitizeText(doc.fileName, 200),
              fileUrl: sanitizeText(doc.fileReference, 300),
              fileSize: doc.fileSize,
              mimeType: doc.mimeType,
              status: "UPLOADED",
            },
          });
        }
      }

      await tx.tradeAuditLog.create({
        data: {
          entityType: "APPLICATION",
          entityId: application.id,
          action: "INFO_PROVIDED",
          performedBy: application.contactEmail,
          note: `Applicant replied to information request with ${newDocuments?.length || 0} supplementary document(s).`,
        },
      });
    });

    return {
      success: true,
      message: "Your information has been submitted to the trade committee for review.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitApplicantInfoResponse:", error);
    return { success: false, message: "Could not submit information update." };
  }
}
