import { z } from "zod";

export const UploadedDocSchema = z.object({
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

export const safeWebUrlSchema = z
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

export const safeInstagramSchema = z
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
