import { z } from "zod";
import {
  ReferrerType,
  ReferrerStatus,
  ReferralAttributionSource,
  CommissionStatus,
  CommissionLedgerType,
  ReferralNotificationChannel,
  ReferralNotificationStatus,
} from "@prisma/client";

export {
  ReferrerType,
  ReferrerStatus,
  ReferralAttributionSource,
  CommissionStatus,
  CommissionLedgerType,
  ReferralNotificationChannel,
  ReferralNotificationStatus,
};

// ============================================================================
// REFERRAL CODE & RULES SCHEMAS
// ============================================================================

export const ReferralCodeRulesSchema = z.object({
  excludeCustomRugs: z.boolean().default(true),
  minSubtotal: z.number().min(0).optional().nullable(),
  maxDiscountCap: z.number().min(0).optional().nullable(),
  firstOrderOnly: z.boolean().default(false),
  perBuyerUsageLimit: z.number().int().min(1).default(1),
  allowedCurrencies: z.array(z.string()).default(["INR", "AED", "GBP", "USD", "CAD", "AUD", "EUR"]),
  allowStacking: z.boolean().default(false),
});

export type ReferralCodeRules = z.infer<typeof ReferralCodeRulesSchema>;

// ============================================================================
// REFERRER CREATION & UPDATE SCHEMAS
// ============================================================================

export const CreateReferrerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please provide a valid email address"),
  phone: z
    .string()
    .min(8, "Phone number is too short")
    .max(20, "Phone number is too long")
    .regex(/^\+?[0-9\s-]+$/, "Invalid phone format. Please use E.164 format (e.g. +971544829117)"),
  whatsappOptIn: z.boolean().default(true),
  country: z.string().default("India"),
  type: z.nativeEnum(ReferrerType).default(ReferrerType.INFLUENCER),
  socialLinks: z
    .object({
      instagram: z.string().optional().nullable(),
      youtube: z.string().optional().nullable(),
      tiktok: z.string().optional().nullable(),
      website: z.string().optional().nullable(),
      linkedin: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  status: z.nativeEnum(ReferrerStatus).default(ReferrerStatus.ACTIVE),
  payoutMethod: z.enum(["BANK_TRANSFER", "UPI", "PAYPAL", "STORE_CREDIT"]).default("BANK_TRANSFER"),
  payoutDetails: z.record(z.string(), z.string()).optional().nullable(),
  taxInfo: z.string().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  userId: z.string().optional().nullable(),

  // Initial code configuration
  customCode: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(20, "Code cannot exceed 20 characters")
    .regex(/^[A-Za-z0-9_-]+$/, "Code can only contain letters, numbers, and underscores")
    .optional()
    .nullable(),
  buyerDiscountPct: z.number().min(1).max(50).default(10),
  commissionPct: z.number().min(1).max(50).default(15),
  rules: ReferralCodeRulesSchema.optional(),
});

export type CreateReferrerInput = z.infer<typeof CreateReferrerSchema>;

export const UpdateReferrerSchema = CreateReferrerSchema.partial().extend({
  id: z.string().uuid(),
});

export type UpdateReferrerInput = z.infer<typeof UpdateReferrerSchema>;

// ============================================================================
// PAYOUT SCHEMAS
// ============================================================================

export const CreatePayoutSchema = z.object({
  referrerId: z.string().uuid(),
  amount: z.number().positive("Payout amount must be greater than zero"),
  currency: z.string().default("INR"),
  method: z.enum(["BANK_TRANSFER", "UPI", "PAYPAL", "STORE_CREDIT"]),
  reference: z.string().min(2, "Transaction reference or UTR is required"),
  note: z.string().max(500).optional().nullable(),
  paidAt: z.string().or(z.date()).optional(),
});

export type CreatePayoutInput = z.infer<typeof CreatePayoutSchema>;

// ============================================================================
// PUBLIC APPLICATION SCHEMA (FOR /referral-program LANDING PAGE)
// ============================================================================

export const PartnerApplicationSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Valid phone number required"),
  country: z.string().min(2, "Country is required"),
  type: z.nativeEnum(ReferrerType).default(ReferrerType.INFLUENCER),
  instagramHandle: z.string().optional().nullable(),
  youtubeChannel: z.string().optional().nullable(),
  websiteUrl: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  audienceSize: z.string().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export type PartnerApplicationInput = z.infer<typeof PartnerApplicationSchema>;

// ============================================================================
// REFERRAL CODE VALIDATION RESULT
// ============================================================================

export interface ReferralValidationResult {
  isValid: boolean;
  code: string;
  referrerId?: string;
  referrerName?: string;
  buyerDiscountPct?: number;
  commissionPct?: number;
  discountAmount?: number;
  discountAmountFormatted?: string;
  rejectionReason?: string;
  marginWarning?: boolean;
  rules?: ReferralCodeRules;
}
