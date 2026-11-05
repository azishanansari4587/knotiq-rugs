"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { calculateQuoteTotals } from "@/lib/quotations/pricing";
import {
  generateNextQuoteNumber,
  formatRevisionNumber,
  parseQuoteNumber,
} from "@/lib/quotations/quote-number";
import {
  assertValidQuoteTransition,
} from "@/lib/quotations/status-machine";
import { generatePublicQuoteToken } from "@/lib/quotations/public-token";
import { COMPANY_FACTS } from "@/lib/company-facts";
import { createTransporter, getSmtpConfig } from "@/lib/mail";
import { QuoteStatus, BuyerType, TaxMode, DiscountType } from "@/lib/quotations/types";
import { renderQuotationDocumentHtml } from "@/lib/quotations/document-html";
import { sanitizeForPublicQuoteView } from "@/lib/quotations/public-token";

// ============================================================================
// 1. ZOD VALIDATION SCHEMAS
// ============================================================================

const quoteItemSchema = z.object({
  id: z.string().optional(),
  productId: z.string().nullable().optional(),
  productName: z.string().min(1, "Product name is required"),
  sku: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  collection: z.string().nullable().optional(),
  craft: z.string().nullable().optional(),
  quality: z.string().nullable().optional(),
  pileHeight: z.string().nullable().optional(),
  unitAreaRate: z.number().nullable().optional(),
  areaUnit: z.string().nullable().optional(),
  areaValue: z.number().nullable().optional(),
  approxWeight: z.string().nullable().optional(),
  material: z.string().nullable().optional(),
  origin: z.string().nullable().optional().default("Handmade in Bhadohi, India"),
  hsCode: z.string().nullable().optional(),
  size: z.string().min(1, "Size is required"),
  shape: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  isCustom: z.boolean().default(false),
  customSpecs: z.record(z.string(), z.any()).nullable().optional(),
  quantity: z.number().int().min(1).default(1),
  unitPrice: z.number().min(0, "Unit price must be >= 0"),
  unitPriceBaseINR: z.number().nullable().optional(),
  lineDiscount: z.number().min(0).default(0),
  leadTimeDays: z.number().nullable().optional(),
  leadTimeWeeks: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  sortOrder: z.number().default(0),
});

const saveQuoteSchema = z.object({
  id: z.string().optional(),
  buyerType: z
    .enum(["RETAIL", "INTERIOR_DESIGNER", "WHOLESALE", "HOSPITALITY", "OTHER"])
    .default("RETAIL"),
  buyerName: z.string().min(1, "Buyer name is required"),
  buyerCompany: z.string().nullable().optional(),
  buyerEmail: z.string().email("Valid email is required"),
  buyerPhone: z.string().nullable().optional(),
  buyerCountry: z.string().default("US"),
  buyerTaxId: z.string().nullable().optional(),
  billingAddress: z.record(z.string(), z.any()).nullable().optional(),
  shippingAddress: z.record(z.string(), z.any()).nullable().optional(),
  projectName: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  sourceType: z.string().nullable().optional(),
  sourceId: z.string().nullable().optional(),
  tradeAccountId: z.string().nullable().optional(),

  currency: z.string().default("USD"),
  fxRateToINR: z.number().min(0.000001).default(1.0),
  items: z.array(quoteItemSchema).min(1, "At least one item is required"),

  discountType: z.enum(["PERCENT", "FIXED"]).nullable().optional(),
  discountValue: z.number().min(0).nullable().optional(),
  packingCharge: z.number().min(0).default(0),
  shippingAmount: z.number().min(0).default(0),
  insuranceAmount: z.number().min(0).default(0),
  taxMode: z
    .enum(["NONE", "EXPORT_ZERO_RATED", "GST_DOMESTIC", "VAT_DESTINATION"])
    .default("EXPORT_ZERO_RATED"),
  taxRate: z.number().min(0).default(0),

  incoterm: z.string().default("DAP"),
  deliveryPort: z.string().nullable().optional(),
  leadTimeDays: z.number().nullable().optional(),
  leadTimeWeeks: z.string().nullable().optional(),
  depositPercent: z.number().min(0).max(100).default(50),
  paymentTerms: z.string().nullable().optional(),
  paymentMilestones: z.array(z.record(z.string(), z.any())).nullable().optional(),
  validUntil: z.string().min(1, "Validity date is required"),
  issueDate: z.string().optional(),

  bankDetailsSnapshot: z.record(z.string(), z.any()).nullable().optional(),
  termsSnapshot: z.string().nullable().optional(),
  coverNote: z.string().nullable().optional(),
  internalNotes: z.string().nullable().optional(),
  attachments: z.array(z.record(z.string(), z.any())).nullable().optional(),
});

// ============================================================================
// 2. QUERY & LIST ACTION
// ============================================================================

export async function getAdminQuotations(options?: {
  status?: string;
  currency?: string;
  country?: string;
  buyerType?: string;
  search?: string;
  expiringSoon?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  await requireAdmin();

  const page = Math.max(1, options?.page || 1);
  const limit = Math.min(100, Math.max(10, options?.limit || 25));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (options?.status && options.status !== "ALL") {
    whereClause.status = options.status;
  }
  if (options?.currency && options.currency !== "ALL") {
    whereClause.currency = options.currency.toUpperCase();
  }
  if (options?.country && options.country !== "ALL") {
    whereClause.buyerCountry = options.country.toUpperCase();
  }
  if (options?.buyerType && options.buyerType !== "ALL") {
    whereClause.buyerType = options.buyerType;
  }
  if (options?.expiringSoon) {
    const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    whereClause.validUntil = {
      lte: threeDaysFromNow,
    };
    whereClause.status = {
      in: ["DRAFT", "SENT", "VIEWED"],
    };
  }

  if (options?.search) {
    const q = options.search.trim();
    whereClause.OR = [
      { quoteNumber: { contains: q } },
      { buyerName: { contains: q } },
      { buyerCompany: { contains: q } },
      { buyerEmail: { contains: q } },
      { reference: { contains: q } },
    ];
  }

  const orderByClause: any = {};
  const sortField = options?.sortBy || "createdAt";
  const sortDirection = options?.sortOrder || "desc";
  orderByClause[sortField] = sortDirection;

  try {
    const [totalCount, quotes, kpiOpen, kpiSentMonth, kpiAccepted, kpiDeclined, kpiExpiring] =
      await Promise.all([
        (db as any).quote.count({ where: whereClause }),
        (db as any).quote.findMany({
          where: whereClause,
          skip,
          take: limit,
          orderBy: orderByClause,
          include: {
            items: {
              select: {
                id: true,
                productName: true,
                size: true,
                quantity: true,
                unitPrice: true,
                lineTotal: true,
              },
            },
          },
        }),
        // KPI 1: Open Quotes Value
        (db as any).quote.aggregate({
          where: { status: { in: ["DRAFT", "SENT", "VIEWED"] } },
          _sum: { totalAmount: true },
          _count: true,
        }).catch(() => ({ _sum: { totalAmount: 0 }, _count: 0 })),
        // KPI 2: Sent This Month
        (db as any).quote.count({
          where: {
            status: { in: ["SENT", "VIEWED", "ACCEPTED"] },
            sentAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        }).catch(() => 0),
        // KPI 3: Accepted Count
        (db as any).quote.count({ where: { status: "ACCEPTED" } }).catch(() => 0),
        // KPI 4: Declined Count
        (db as any).quote.count({ where: { status: "DECLINED" } }).catch(() => 0),
        // KPI 5: Expiring Soon
        (db as any).quote.count({
          where: {
            status: { in: ["SENT", "VIEWED"] },
            validUntil: {
              lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
              gte: new Date(),
            },
          },
        }).catch(() => 0),
      ]);

    const totalClosed = kpiAccepted + kpiDeclined;
    const winRate =
      totalClosed > 0 ? Math.round((kpiAccepted / totalClosed) * 100) : 0;

    return {
      quotes: quotes.map((q: any) => ({
        ...q,
        subtotalAmount: Number(q.subtotalAmount),
        shippingAmount: Number(q.shippingAmount || 0),
        discountAmount: Number(q.discountAmount || 0),
        totalAmount: Number(q.totalAmount),
        validUntil: q.validUntil ? new Date(q.validUntil).toISOString() : null,
        issueDate: q.issueDate ? new Date(q.issueDate).toISOString() : null,
        createdAt: new Date(q.createdAt).toISOString(),
        isExpiringSoon:
          q.validUntil &&
          new Date(q.validUntil).getTime() <= Date.now() + 3 * 86400000 &&
          ["DRAFT", "SENT", "VIEWED"].includes(q.status),
        isExpired:
          q.validUntil &&
          new Date(q.validUntil).getTime() < Date.now() &&
          q.status !== "ACCEPTED",
      })),
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
      kpi: {
        openValue: Number(kpiOpen._sum?.totalAmount || 0),
        openCount: kpiOpen._count || 0,
        sentThisMonth: kpiSentMonth,
        winRate,
        expiringSoonCount: kpiExpiring,
      },
    };
  } catch (error) {
    console.error("Error in getAdminQuotations:", error);
    return {
      quotes: [],
      pagination: { page: 1, limit, totalCount: 0, totalPages: 0 },
      kpi: { openValue: 0, openCount: 0, sentThisMonth: 0, winRate: 0, expiringSoonCount: 0 },
    };
  }
}

// ============================================================================
// 3. DETAIL ACTION
// ============================================================================

export async function getAdminQuotationById(id: string) {
  await requireAdmin();

  try {
    const quote = await (db as any).quote.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
        },
        versions: {
          orderBy: { versionNumber: "desc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!quote) return null;

    return {
      ...quote,
      subtotalAmount: Number(quote.subtotalAmount),
      discountAmount: Number(quote.discountAmount || 0),
      packingCharge: Number(quote.packingCharge || 0),
      shippingAmount: Number(quote.shippingAmount || 0),
      insuranceAmount: Number(quote.insuranceAmount || 0),
      taxAmount: Number(quote.taxAmount || 0),
      taxRate: Number(quote.taxRate || 0),
      totalAmount: Number(quote.totalAmount),
      totalAmountBaseINR: Number(quote.totalAmountBaseINR || 0),
      fxRateToINR: Number(quote.fxRateToINR || 1),
      validUntil: quote.validUntil ? new Date(quote.validUntil).toISOString() : null,
      issueDate: quote.issueDate ? new Date(quote.issueDate).toISOString() : null,
      createdAt: new Date(quote.createdAt).toISOString(),
      sentAt: quote.sentAt ? new Date(quote.sentAt).toISOString() : null,
      viewedAt: quote.viewedAt ? new Date(quote.viewedAt).toISOString() : null,
      acceptedAt: quote.acceptedAt ? new Date(quote.acceptedAt).toISOString() : null,
      declinedAt: quote.declinedAt ? new Date(quote.declinedAt).toISOString() : null,
      items: (quote.items || []).map((it: any) => ({
        ...it,
        unitPrice: Number(it.unitPrice || it.unitTradePrice || 0),
        unitPriceBaseINR: Number(it.unitPriceBaseINR || 0),
        lineDiscount: Number(it.lineDiscount || 0),
        lineTotal: Number(it.lineTotal || it.totalPrice || 0),
      })),
      versions: (quote.versions || []).map((v: any) => ({
        ...v,
        createdAt: new Date(v.createdAt).toISOString(),
      })),
      activities: (quote.activities || []).map((a: any) => ({
        ...a,
        createdAt: new Date(a.createdAt).toISOString(),
      })),
    };
  } catch (error) {
    console.error("Error in getAdminQuotationById:", error);
    return null;
  }
}

// ============================================================================
// 4. CREATE / UPDATE ACTION
// ============================================================================

export async function saveQuotationDraftAction(rawData: unknown) {
  const session = await requireAdmin();

  const parseResult = saveQuoteSchema.safeParse(rawData);
  if (!parseResult.success) {
    const errorMsg = parseResult.error.issues.map((e: any) => e.message).join(", ");
    return { success: false, message: `Validation Error: ${errorMsg}` };
  }

  const data = parseResult.data;

  // Run authoritative pricing engine
  const calculation = calculateQuoteTotals({
    currency: data.currency,
    items: data.items,
    discountType: data.discountType,
    discountValue: data.discountValue,
    packingCharge: data.packingCharge,
    shippingAmount: data.shippingAmount,
    insuranceAmount: data.insuranceAmount,
    taxMode: data.taxMode,
    taxRate: data.taxRate,
    fxRateToINR: data.fxRateToINR,
  });

  const validUntilDate = new Date(data.validUntil);
  const issueDate = data.issueDate ? new Date(data.issueDate) : new Date();

  try {
    if (data.id) {
      // 1. UPDATE EXISTING DRAFT
      const existing = await (db as any).quote.findUnique({
        where: { id: data.id },
      });

      if (!existing) {
        return { success: false, message: "Quotation record not found." };
      }

      if (existing.status !== "DRAFT" && existing.status !== "REVISION_REQUESTED") {
        return {
          success: false,
          message:
            "This quotation has already been sent or locked. Please use 'Revise' to create a new revision.",
        };
      }

      const updated = await (db as any).$transaction(async (tx: any) => {
        // Delete old items and insert fresh
        await tx.quoteItem.deleteMany({ where: { quoteId: data.id } });

        const q = await tx.quote.update({
          where: { id: data.id },
          data: {
            buyerType: data.buyerType,
            buyerName: data.buyerName.trim(),
            buyerCompany: data.buyerCompany?.trim() || null,
            buyerEmail: data.buyerEmail.toLowerCase().trim(),
            buyerPhone: data.buyerPhone?.trim() || null,
            buyerCountry: data.buyerCountry.toUpperCase().trim(),
            buyerTaxId: data.buyerTaxId?.trim() || null,
            billingAddress: data.billingAddress || null,
            shippingAddress: data.shippingAddress || null,
            projectName: data.projectName?.trim() || null,
            reference: data.reference?.trim() || null,
            tradeAccountId: data.tradeAccountId || null,
            currency: calculation.currency,
            baseCurrency: "INR",
            fxRateToINR: calculation.fxRateToINR,
            subtotalAmount: calculation.subtotal,
            discountType: calculation.discountType,
            discountValue: calculation.discountValue,
            discountAmount: calculation.discountAmount,
            packingCharge: calculation.packingCharge,
            shippingAmount: calculation.shippingAmount,
            insuranceAmount: calculation.insuranceAmount,
            taxMode: calculation.taxMode,
            taxRate: calculation.taxRate,
            taxAmount: calculation.taxAmount,
            totalAmount: calculation.grandTotal,
            totalAmountBaseINR: calculation.grandTotalBaseINR,
            incoterm: data.incoterm || "DAP",
            deliveryPort: data.deliveryPort || null,
            leadTimeDays: data.leadTimeDays || null,
            leadTimeWeeks: data.leadTimeWeeks || null,
            depositPercent: data.depositPercent ?? 50,
            paymentTerms: data.paymentTerms || null,
            paymentMilestones: data.paymentMilestones || null,
            validUntil: validUntilDate,
            issueDate,
            bankDetailsSnapshot: data.bankDetailsSnapshot || null,
            termsSnapshot: data.termsSnapshot || null,
            coverNote: data.coverNote || null,
            internalNotes: data.internalNotes || null,
            attachments: data.attachments || null,
            items: {
              create: calculation.items.map((it, idx) => ({
                productId: it.productId || null,
                productName: it.productName,
                sku: it.sku || null,
                imageUrl: it.imageUrl || null,
                description: it.description || null,
                collection: it.collection || null,
                craft: it.craft || null,
                quality: it.quality || null,
                pileHeight: it.pileHeight || null,
                material: it.material || null,
                origin: it.origin || "Handmade in Bhadohi, India",
                hsCode: it.hsCode || null,
                size: it.size,
                shape: it.shape || null,
                color: it.color || null,
                isCustom: Boolean(it.isCustom),
                customSpecs: {
                  ...(typeof it.customSpecs === "object" && it.customSpecs ? it.customSpecs : {}),
                  ...(it.unitAreaRate !== undefined ? { unitAreaRate: it.unitAreaRate } : {}),
                  ...(it.areaUnit !== undefined ? { areaUnit: it.areaUnit } : {}),
                  ...(it.areaValue !== undefined ? { areaValue: it.areaValue } : {}),
                  ...(it.approxWeight !== undefined ? { approxWeight: it.approxWeight } : {}),
                },
                quantity: it.quantity,
                unitPrice: it.unitPrice,
                unitPriceBaseINR: it.unitPriceBaseINR || null,
                lineDiscount: it.lineDiscount,
                lineTotal: it.lineTotal,
                totalPrice: it.lineTotal,
                leadTimeDays: it.leadTimeDays || null,
                leadTimeWeeks: it.leadTimeWeeks || null,
                notes: it.notes || null,
                sortOrder: idx,
              })),
            },
          },
        });

        // Record Activity
        await tx.quoteActivity.create({
          data: {
            quoteId: q.id,
            action: "EDITED",
            actorType: "ADMIN",
            actorId: session.userId,
            details: {
              totalAmount: calculation.grandTotal,
              currency: calculation.currency,
              itemCount: calculation.items.length,
            },
          },
        });

        return q;
      });

      revalidatePath("/admin/quotations");
      revalidatePath(`/admin/quotations/${updated.id}`);
      return { success: true, message: "Quotation draft updated.", quote: updated };
    } else {
      // 2. CREATE BRAND NEW QUOTATION
      const quoteNumber = await generateNextQuoteNumber();
      const publicToken = generatePublicQuoteToken();

      const created = await (db as any).$transaction(async (tx: any) => {
        const q = await tx.quote.create({
          data: {
            quoteNumber,
            publicToken,
            buyerType: data.buyerType,
            buyerName: data.buyerName.trim(),
            buyerCompany: data.buyerCompany?.trim() || null,
            buyerEmail: data.buyerEmail.toLowerCase().trim(),
            buyerPhone: data.buyerPhone?.trim() || null,
            buyerCountry: data.buyerCountry.toUpperCase().trim(),
            buyerTaxId: data.buyerTaxId?.trim() || null,
            billingAddress: data.billingAddress || null,
            shippingAddress: data.shippingAddress || null,
            projectName: data.projectName?.trim() || null,
            reference: data.reference?.trim() || null,
            sourceType: data.sourceType || null,
            sourceId: data.sourceId || null,
            tradeAccountId: data.tradeAccountId || null,
            status: "DRAFT",
            version: 1,
            currency: calculation.currency,
            baseCurrency: "INR",
            fxRateToINR: calculation.fxRateToINR,
            subtotalAmount: calculation.subtotal,
            discountType: calculation.discountType,
            discountValue: calculation.discountValue,
            discountAmount: calculation.discountAmount,
            packingCharge: calculation.packingCharge,
            shippingAmount: calculation.shippingAmount,
            insuranceAmount: calculation.insuranceAmount,
            taxMode: calculation.taxMode,
            taxRate: calculation.taxRate,
            taxAmount: calculation.taxAmount,
            totalAmount: calculation.grandTotal,
            totalAmountBaseINR: calculation.grandTotalBaseINR,
            incoterm: data.incoterm || "DAP",
            deliveryPort: data.deliveryPort || null,
            leadTimeDays: data.leadTimeDays || null,
            leadTimeWeeks: data.leadTimeWeeks || null,
            depositPercent: data.depositPercent ?? 50,
            paymentTerms: data.paymentTerms || null,
            paymentMilestones: data.paymentMilestones || null,
            validUntil: validUntilDate,
            issueDate,
            bankDetailsSnapshot: data.bankDetailsSnapshot || null,
            termsSnapshot: data.termsSnapshot || null,
            coverNote: data.coverNote || null,
            internalNotes: data.internalNotes || null,
            attachments: data.attachments || null,
            createdBy: session.userId,
            items: {
              create: calculation.items.map((it, idx) => ({
                productId: it.productId || null,
                productName: it.productName,
                sku: it.sku || null,
                imageUrl: it.imageUrl || null,
                description: it.description || null,
                collection: it.collection || null,
                craft: it.craft || null,
                quality: it.quality || null,
                pileHeight: it.pileHeight || null,
                material: it.material || null,
                origin: it.origin || "Handmade in Bhadohi, India",
                hsCode: it.hsCode || null,
                size: it.size,
                shape: it.shape || null,
                color: it.color || null,
                isCustom: Boolean(it.isCustom),
                customSpecs: {
                  ...(typeof it.customSpecs === "object" && it.customSpecs ? it.customSpecs : {}),
                  ...(it.unitAreaRate !== undefined ? { unitAreaRate: it.unitAreaRate } : {}),
                  ...(it.areaUnit !== undefined ? { areaUnit: it.areaUnit } : {}),
                  ...(it.areaValue !== undefined ? { areaValue: it.areaValue } : {}),
                  ...(it.approxWeight !== undefined ? { approxWeight: it.approxWeight } : {}),
                },
                quantity: it.quantity,
                unitPrice: it.unitPrice,
                unitPriceBaseINR: it.unitPriceBaseINR || null,
                lineDiscount: it.lineDiscount,
                lineTotal: it.lineTotal,
                totalPrice: it.lineTotal,
                leadTimeDays: it.leadTimeDays || null,
                leadTimeWeeks: it.leadTimeWeeks || null,
                notes: it.notes || null,
                sortOrder: idx,
              })),
            },
          },
        });

        // Record Initial Activity
        await tx.quoteActivity.create({
          data: {
            quoteId: q.id,
            action: "CREATED",
            actorType: "ADMIN",
            actorId: session.userId,
            details: {
              quoteNumber,
              totalAmount: calculation.grandTotal,
              currency: calculation.currency,
            },
          },
        });

        return q;
      });

      revalidatePath("/admin/quotations");
      return { success: true, message: `Quotation ${quoteNumber} created.`, quote: created };
    }
  } catch (error: any) {
    console.error("Error in saveQuotationDraftAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to save quotation draft.",
    };
  }
}

// ============================================================================
// 5. REVISE QUOTATION ACTION
// ============================================================================

export async function createQuotationRevisionAction(
  quoteId: string,
  revisionReason?: string
) {
  const session = await requireAdmin();

  try {
    const parentQuote = await (db as any).quote.findUnique({
      where: { id: quoteId },
      include: { items: true },
    });

    if (!parentQuote) {
      return { success: false, message: "Parent quotation not found." };
    }

    const { base, revision } = parseQuoteNumber(parentQuote.quoteNumber);
    const nextRevisionIndex = revision + 1;
    const nextRevisionQuoteNumber = formatRevisionNumber(base, nextRevisionIndex);
    const nextVersionNumber = (parentQuote.version || 1) + 1;
    const newPublicToken = generatePublicQuoteToken();

    // 14-day validity renewal by default
    const newValidUntil = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const revisionQuote = await (db as any).$transaction(async (tx: any) => {
      // 1. Snapshot previous state into parent's QuoteVersion
      await tx.quoteVersion.create({
        data: {
          quoteId: parentQuote.id,
          versionNumber: parentQuote.version || 1,
          snapshotData: parentQuote,
          createdReason: revisionReason || `Revised to ${nextRevisionQuoteNumber}`,
        },
      });

      // 2. Create the child revised quotation in DRAFT
      const rev = await tx.quote.create({
        data: {
          quoteNumber: nextRevisionQuoteNumber,
          publicToken: newPublicToken,
          parentQuoteId: parentQuote.id,
          buyerType: parentQuote.buyerType,
          buyerName: parentQuote.buyerName,
          buyerCompany: parentQuote.buyerCompany,
          buyerEmail: parentQuote.buyerEmail,
          buyerPhone: parentQuote.buyerPhone,
          buyerCountry: parentQuote.buyerCountry,
          buyerTaxId: parentQuote.buyerTaxId,
          billingAddress: parentQuote.billingAddress,
          shippingAddress: parentQuote.shippingAddress,
          projectName: parentQuote.projectName,
          reference: parentQuote.reference,
          sourceType: parentQuote.sourceType,
          sourceId: parentQuote.sourceId,
          tradeAccountId: parentQuote.tradeAccountId,
          status: "DRAFT",
          version: nextVersionNumber,
          currency: parentQuote.currency,
          baseCurrency: parentQuote.baseCurrency || "INR",
          fxRateToINR: parentQuote.fxRateToINR,
          subtotalAmount: parentQuote.subtotalAmount,
          discountType: parentQuote.discountType,
          discountValue: parentQuote.discountValue,
          discountAmount: parentQuote.discountAmount,
          packingCharge: parentQuote.packingCharge,
          shippingAmount: parentQuote.shippingAmount,
          insuranceAmount: parentQuote.insuranceAmount,
          taxMode: parentQuote.taxMode,
          taxRate: parentQuote.taxRate,
          taxAmount: parentQuote.taxAmount,
          totalAmount: parentQuote.totalAmount,
          totalAmountBaseINR: parentQuote.totalAmountBaseINR,
          incoterm: parentQuote.incoterm,
          deliveryPort: parentQuote.deliveryPort,
          leadTimeDays: parentQuote.leadTimeDays,
          leadTimeWeeks: parentQuote.leadTimeWeeks,
          depositPercent: parentQuote.depositPercent,
          paymentTerms: parentQuote.paymentTerms,
          paymentMilestones: parentQuote.paymentMilestones,
          validUntil: newValidUntil,
          issueDate: new Date(),
          bankDetailsSnapshot: parentQuote.bankDetailsSnapshot,
          termsSnapshot: parentQuote.termsSnapshot,
          coverNote: parentQuote.coverNote,
          internalNotes: parentQuote.internalNotes,
          createdBy: session.userId,
          items: {
            create: parentQuote.items.map((it: any) => ({
              productId: it.productId,
              productName: it.productName,
              sku: it.sku,
              imageUrl: it.imageUrl,
              description: it.description,
              collection: it.collection,
              craft: it.craft,
              quality: it.quality,
              pileHeight: it.pileHeight,
              material: it.material,
              origin: it.origin,
              hsCode: it.hsCode,
              size: it.size,
              shape: it.shape,
              color: it.color,
              isCustom: it.isCustom,
              customSpecs: it.customSpecs,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              unitPriceBaseINR: it.unitPriceBaseINR,
              lineDiscount: it.lineDiscount,
              lineTotal: it.lineTotal,
              totalPrice: it.totalPrice,
              leadTimeDays: it.leadTimeDays,
              leadTimeWeeks: it.leadTimeWeeks,
              notes: it.notes,
              sortOrder: it.sortOrder,
            })),
          },
        },
      });

      // 3. Mark parent's activity
      await tx.quoteActivity.create({
        data: {
          quoteId: parentQuote.id,
          action: "REVISED",
          actorType: "ADMIN",
          actorId: session.userId,
          details: {
            childQuoteNumber: nextRevisionQuoteNumber,
            reason: revisionReason,
          },
        },
      });

      return rev;
    });

    revalidatePath("/admin/quotations");
    return {
      success: true,
      message: `Revision ${nextRevisionQuoteNumber} created as a draft.`,
      quote: revisionQuote,
    };
  } catch (error: any) {
    console.error("Error creating quotation revision:", error);
    return { success: false, message: error?.message || "Failed to create revision." };
  }
}

// ============================================================================
// 6. DUPLICATE QUOTATION ACTION
// ============================================================================

export async function duplicateQuotationAction(quoteId: string) {
  const session = await requireAdmin();

  try {
    const sourceQuote = await (db as any).quote.findUnique({
      where: { id: quoteId },
      include: { items: true },
    });

    if (!sourceQuote) {
      return { success: false, message: "Source quotation not found." };
    }

    const nextQuoteNumber = await generateNextQuoteNumber();
    const newPublicToken = generatePublicQuoteToken();
    const newValidUntil = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const duplicated = await (db as any).$transaction(async (tx: any) => {
      const q = await tx.quote.create({
        data: {
          quoteNumber: nextQuoteNumber,
          publicToken: newPublicToken,
          buyerType: sourceQuote.buyerType,
          buyerName: `${sourceQuote.buyerName} (Copy)`,
          buyerCompany: sourceQuote.buyerCompany,
          buyerEmail: sourceQuote.buyerEmail,
          buyerPhone: sourceQuote.buyerPhone,
          buyerCountry: sourceQuote.buyerCountry,
          buyerTaxId: sourceQuote.buyerTaxId,
          billingAddress: sourceQuote.billingAddress,
          shippingAddress: sourceQuote.shippingAddress,
          projectName: sourceQuote.projectName ? `${sourceQuote.projectName} (Copy)` : null,
          reference: null,
          sourceType: "DUPLICATED",
          sourceId: sourceQuote.id,
          tradeAccountId: sourceQuote.tradeAccountId,
          status: "DRAFT",
          version: 1,
          currency: sourceQuote.currency,
          baseCurrency: sourceQuote.baseCurrency || "INR",
          fxRateToINR: sourceQuote.fxRateToINR,
          subtotalAmount: sourceQuote.subtotalAmount,
          discountType: sourceQuote.discountType,
          discountValue: sourceQuote.discountValue,
          discountAmount: sourceQuote.discountAmount,
          packingCharge: sourceQuote.packingCharge,
          shippingAmount: sourceQuote.shippingAmount,
          insuranceAmount: sourceQuote.insuranceAmount,
          taxMode: sourceQuote.taxMode,
          taxRate: sourceQuote.taxRate,
          taxAmount: sourceQuote.taxAmount,
          totalAmount: sourceQuote.totalAmount,
          totalAmountBaseINR: sourceQuote.totalAmountBaseINR,
          incoterm: sourceQuote.incoterm,
          deliveryPort: sourceQuote.deliveryPort,
          leadTimeDays: sourceQuote.leadTimeDays,
          leadTimeWeeks: sourceQuote.leadTimeWeeks,
          depositPercent: sourceQuote.depositPercent,
          paymentTerms: sourceQuote.paymentTerms,
          paymentMilestones: sourceQuote.paymentMilestones,
          validUntil: newValidUntil,
          issueDate: new Date(),
          bankDetailsSnapshot: sourceQuote.bankDetailsSnapshot,
          termsSnapshot: sourceQuote.termsSnapshot,
          coverNote: sourceQuote.coverNote,
          internalNotes: sourceQuote.internalNotes,
          createdBy: session.userId,
          items: {
            create: sourceQuote.items.map((it: any) => ({
              productId: it.productId,
              productName: it.productName,
              sku: it.sku,
              imageUrl: it.imageUrl,
              description: it.description,
              collection: it.collection,
              craft: it.craft,
              quality: it.quality,
              pileHeight: it.pileHeight,
              material: it.material,
              origin: it.origin,
              hsCode: it.hsCode,
              size: it.size,
              shape: it.shape,
              color: it.color,
              isCustom: it.isCustom,
              customSpecs: it.customSpecs,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              unitPriceBaseINR: it.unitPriceBaseINR,
              lineDiscount: it.lineDiscount,
              lineTotal: it.lineTotal,
              totalPrice: it.totalPrice,
              leadTimeDays: it.leadTimeDays,
              leadTimeWeeks: it.leadTimeWeeks,
              notes: it.notes,
              sortOrder: it.sortOrder,
            })),
          },
        },
      });

      await tx.quoteActivity.create({
        data: {
          quoteId: q.id,
          action: "CREATED",
          actorType: "ADMIN",
          actorId: session.userId,
          details: {
            duplicatedFrom: sourceQuote.quoteNumber,
          },
        },
      });

      return q;
    });

    revalidatePath("/admin/quotations");
    return {
      success: true,
      message: `Quotation duplicated as ${nextQuoteNumber}.`,
      quote: duplicated,
    };
  } catch (error: any) {
    console.error("Error duplicating quotation:", error);
    return { success: false, message: error?.message || "Failed to duplicate quotation." };
  }
}

// ============================================================================
// 7. SEND QUOTATION VIA EMAIL ACTION
// ============================================================================

export async function sendQuotationEmailAction(
  quoteId: string,
  options?: {
    customSubject?: string;
    customMessage?: string;
    ccSelf?: boolean;
  }
) {
  const session = await requireAdmin();

  try {
    const quote = await (db as any).quote.findUnique({
      where: { id: quoteId },
      include: { items: true },
    });

    if (!quote) {
      return { success: false, message: "Quotation record not found." };
    }

    if (!quote.buyerEmail || !quote.buyerEmail.includes("@")) {
      return { success: false, message: "Buyer email is invalid or missing." };
    }

    if (quote.items.length === 0) {
      return { success: false, message: "Cannot send empty quotation with 0 items." };
    }

    const appBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.knotiqrugs.com";

    const publicUrl = `${appBaseUrl}/q/${quote.publicToken}`;
    const pdfDownloadUrl = `${appBaseUrl}/api/q/${quote.publicToken}/pdf`;

    const config = getSmtpConfig();
    const transporter = createTransporter();

    const subject =
      options?.customSubject?.trim() ||
      `Commercial Quotation ${quote.quoteNumber} — Knotiq Rugs`;

    const recipient = quote.buyerEmail.toLowerCase().trim();
    const ccList = options?.ccSelf ? [config.adminEmail] : undefined;

    const formattedTotal = `${quote.currency} ${Number(quote.totalAmount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FAF7F2; margin: 0; padding: 32px 16px; color: #1F1B16;">
          <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2D9CB; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.03);">
            <!-- Header -->
            <div style="background: #1B2A41; padding: 28px 24px; text-align: center;">
              <h1 style="color: #FFFFFF; font-family: 'Georgia', serif; font-size: 22px; margin: 0; letter-spacing: 3px; text-transform: uppercase;">KNOTIQ RUGS</h1>
              <p style="color: #A88A4E; font-size: 10px; text-transform: uppercase; letter-spacing: 2px; margin: 6px 0 0; font-weight: 600;">Atelier &bull; Bhadohi Looms</p>
            </div>

            <!-- Body -->
            <div style="padding: 32px 28px;">
              <h2 style="font-size: 18px; color: #1F1B16; margin-top: 0; font-weight: 600;">Dear ${quote.buyerName},</h2>
              
              ${
                options?.customMessage
                  ? `<div style="font-size: 14px; line-height: 1.6; color: #44403C; margin-bottom: 20px; white-space: pre-line;">${options.customMessage}</div>`
                  : `<p style="font-size: 14px; line-height: 1.6; color: #44403C; margin-bottom: 20px;">
                      Thank you for your interest in Knotiq Rugs. We have prepared an official commercial quotation tailored to your specifications.
                    </p>`
              }

              <!-- Summary Card -->
              <div style="background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 18px; margin: 24px 0;">
                <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                  <tr>
                    <td style="color: #5F574D; padding: 4px 0;">Quotation Ref:</td>
                    <td style="font-weight: 700; color: #1B2A41; text-align: right; font-family: monospace;">${quote.quoteNumber}</td>
                  </tr>
                  <tr>
                    <td style="color: #5F574D; padding: 4px 0;">Total Value:</td>
                    <td style="font-weight: 700; color: #1B2A41; text-align: right; font-size: 15px;">${formattedTotal}</td>
                  </tr>
                  <tr>
                    <td style="color: #5F574D; padding: 4px 0;">Commercial Terms:</td>
                    <td style="font-weight: 600; color: #1F1B16; text-align: right;">${quote.incoterm || "DAP"} (Door Delivery)</td>
                  </tr>
                  <tr>
                    <td style="color: #5F574D; padding: 4px 0;">Valid Until:</td>
                    <td style="font-weight: 600; color: #B5573A; text-align: right;">${new Date(quote.validUntil).toLocaleDateString()}</td>
                  </tr>
                </table>
              </div>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 32px 0 24px;">
                <a href="${publicUrl}" style="background: #1B2A41; color: #FFFFFF; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; text-decoration: none; padding: 14px 32px; border-radius: 4px; display: inline-block;">
                  View &amp; Accept Quotation &rarr;
                </a>
              </div>

              <div style="text-align: center; font-size: 12px; color: #78716C;">
                You can also <a href="${pdfDownloadUrl}" style="color: #1B2A41; text-decoration: underline;">download the official A4 PDF copy</a> directly.
              </div>
            </div>

            <!-- Footer -->
            <div style="background: #FAF7F2; padding: 20px; border-top: 1px solid #E2D9CB; text-align: center; font-size: 11px; color: #78716C; line-height: 1.5;">
              <strong>Knotiq Rugs</strong> &bull; Devpurwa, Bhadohi-Mirzapur 231001, UP, India<br />
              Concierge Phone / WhatsApp: +971 544829117 &bull; info@knotiqrugs.com
            </div>
          </div>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"${COMPANY_FACTS.identity.legalName}" <${config.user}>`,
      to: recipient,
      cc: ccList,
      replyTo: config.adminEmail,
      subject,
      html: emailHtml,
    });

    // Update quote status to SENT and record timestamp
    await (db as any).$transaction(async (tx: any) => {
      await tx.quote.update({
        where: { id: quote.id },
        data: {
          status: quote.status === "DRAFT" ? "SENT" : quote.status,
          sentAt: new Date(),
        },
      });

      // Snapshot version
      await tx.quoteVersion.create({
        data: {
          quoteId: quote.id,
          versionNumber: quote.version || 1,
          snapshotData: quote,
          createdReason: `Emailed to ${recipient}`,
        },
      });

      // Record Activity
      await tx.quoteActivity.create({
        data: {
          quoteId: quote.id,
          action: "SENT_EMAIL",
          actorType: "ADMIN",
          actorId: session.userId,
          details: {
            recipient,
            subject,
            ccSelf: options?.ccSelf ?? false,
          },
        },
      });
    });

    revalidatePath("/admin/quotations");
    revalidatePath(`/admin/quotations/${quote.id}`);

    return {
      success: true,
      message: `Quotation ${quote.quoteNumber} successfully dispatched to ${recipient}.`,
    };
  } catch (error: any) {
    console.error("Error in sendQuotationEmailAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to dispatch email quotation.",
    };
  }
}

// ============================================================================
// 8. UPDATE STATUS ACTION
// ============================================================================

export async function updateQuotationStatusAdmin(
  quoteId: string,
  newStatus: QuoteStatus,
  reason?: string
) {
  const session = await requireAdmin();

  try {
    const quote = await (db as any).quote.findUnique({
      where: { id: quoteId },
    });

    if (!quote) return { success: false, message: "Quotation not found." };

    assertValidQuoteTransition(quote.status, newStatus);

    await (db as any).$transaction(async (tx: any) => {
      const updateData: any = { status: newStatus };
      if (newStatus === "ACCEPTED") {
        updateData.acceptedAt = new Date();
      } else if (newStatus === "DECLINED") {
        updateData.declinedAt = new Date();
        updateData.declineReason = reason || null;
      }

      await tx.quote.update({
        where: { id: quoteId },
        data: updateData,
      });

      await tx.quoteActivity.create({
        data: {
          quoteId,
          action: newStatus,
          actorType: "ADMIN",
          actorId: session.userId,
          details: { reason },
        },
      });
    });

    revalidatePath("/admin/quotations");
    revalidatePath(`/admin/quotations/${quoteId}`);
    return { success: true, message: `Status updated to ${newStatus}.` };
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to update status." };
  }
}

// ============================================================================
// 9. CONVERT QUOTATION TO ORDER DRAFT
// ============================================================================

export async function convertQuotationToOrderAction(quoteId: string) {
  const session = await requireAdmin();

  try {
    const quote = await (db as any).quote.findUnique({
      where: { id: quoteId },
      include: { items: true },
    });

    if (!quote) return { success: false, message: "Quotation not found." };

    if (quote.convertedOrderId) {
      return {
        success: false,
        message: `Already converted to Order ${quote.convertedOrderId}.`,
      };
    }

    if (quote.status !== "ACCEPTED" && quote.status !== "SENT" && quote.status !== "VIEWED") {
      return {
        success: false,
        message: "Only accepted or active quotations can be converted to an order.",
      };
    }

    const orderNumber = `ORD-Q-${quote.quoteNumber.replace(/^KQ-/, "")}`;

    const orderDraft = await (db as any).$transaction(async (tx: any) => {
      // 1. Create Order record
      const order = await tx.order.create({
        data: {
          orderNumber,
          email: quote.buyerEmail,
          phone: quote.buyerPhone || "None",
          status: "PENDING",
          paymentStatus: "PENDING",
          currency: quote.currency,
          subtotal: quote.subtotalAmount,
          discountTotal: quote.discountAmount || 0,
          shippingTotal: quote.shippingAmount || 0,
          taxTotal: quote.taxAmount || 0,
          totalAmount: quote.totalAmount,
          incoterm: quote.incoterm || "DAP",
          shippingAddress: JSON.stringify(quote.shippingAddress || {}),
          billingAddress: JSON.stringify(quote.billingAddress || quote.shippingAddress || {}),
          shippingAddressJson: quote.shippingAddress || {},
          billingAddressJson: quote.billingAddress || quote.shippingAddress || {},
          items: {
            create: quote.items.map((it: any) => ({
              productName: it.productName,
              productId: it.productId || null,
              size: it.size,
              color: it.color || "Standard",
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              totalPrice: it.lineTotal,
              customSpecs: it.customSpecs || null,
              isCustom: it.isCustom,
            })),
          },
        },
      });

      // 2. Link convertedOrderId and update status
      await tx.quote.update({
        where: { id: quote.id },
        data: {
          convertedOrderId: order.id,
          status: "ACCEPTED",
          acceptedAt: quote.acceptedAt || new Date(),
        },
      });

      // 3. Log Activity
      await tx.quoteActivity.create({
        data: {
          quoteId: quote.id,
          action: "CONVERTED",
          actorType: "ADMIN",
          actorId: session.userId,
          details: {
            orderId: order.id,
            orderNumber,
          },
        },
      });

      return order;
    });

    revalidatePath("/admin/quotations");
    revalidatePath(`/admin/quotations/${quote.id}`);
    revalidatePath("/admin/orders");

    return {
      success: true,
      message: `Quotation successfully converted to Order #${orderNumber}!`,
      orderId: orderDraft.id,
      orderNumber,
    };
  } catch (error: any) {
    console.error("Error converting quotation to order:", error);
    return {
      success: false,
      message: error?.message || "Failed to convert quotation to order.",
    };
  }
}

// ============================================================================
// 10. CSV EXPORT
// ============================================================================

export async function exportQuotationsCsvAction(filters?: {
  status?: string;
  currency?: string;
  buyerType?: string;
  search?: string;
}) {
  await requireAdmin();

  try {
    const whereClause: any = {};
    if (filters?.status && filters.status !== "ALL") whereClause.status = filters.status;
    if (filters?.currency && filters.currency !== "ALL") whereClause.currency = filters.currency;
    if (filters?.buyerType && filters.buyerType !== "ALL") whereClause.buyerType = filters.buyerType;

    const quotes = await (db as any).quote.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 1000,
    });

    const headers = [
      "Quote Number",
      "Status",
      "Buyer Name",
      "Buyer Company",
      "Buyer Email",
      "Country",
      "Currency",
      "Subtotal",
      "Discount",
      "Total Amount",
      "Incoterm",
      "Issue Date",
      "Valid Until",
      "Created At",
    ];

    const rows = quotes.map((q: any) => [
      q.quoteNumber,
      q.status,
      `"${(q.buyerName || "").replace(/"/g, '""')}"`,
      `"${(q.buyerCompany || "").replace(/"/g, '""')}"`,
      q.buyerEmail,
      q.buyerCountry,
      q.currency,
      Number(q.subtotalAmount).toFixed(2),
      Number(q.discountAmount || 0).toFixed(2),
      Number(q.totalAmount).toFixed(2),
      q.incoterm,
      q.issueDate ? new Date(q.issueDate).toISOString().slice(0, 10) : "",
      q.validUntil ? new Date(q.validUntil).toISOString().slice(0, 10) : "",
      new Date(q.createdAt).toISOString().slice(0, 10),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
    return csvContent;
  } catch (error: any) {
    throw new Error("Failed to export quotations CSV.");
  }
}

// ============================================================================
// 11. COMPOSER HELPERS: PRODUCT & BUYER SEARCH & FX
// ============================================================================

export async function searchProductsForQuotation(query: string) {
  await requireAdmin();
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const products = await db.product.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { slug: { contains: trimmed } },
        ],
      },
      include: {
        category: { select: { name: true } },
        collection: { select: { name: true } },
        images: { select: { url: true } },
        variants: true,
      },
      take: 8,
    });

    return products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category?.name || "Handmade Rug",
      collection: p.collection?.name || null,
      material: p.material || "100% New Zealand Wool & Pure Silk",
      pileHeight: p.pileHeight || "10-12mm",
      craft: p.construction || "Hand-Knotted",
      basePrice: Number(p.basePrice || 0),
      variants: (p.variants || []).map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color || "Standard",
        price: Number(v.price || p.basePrice || 0),
        image: p.images?.[0]?.url || null,
        sku: v.sku || null,
      })),
    }));
  } catch (error) {
    console.error("Error searching products for quotation:", error);
    return [];
  }
}

export async function searchBuyersForQuotation(query: string) {
  await requireAdmin();
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  try {
    const [users, tradeAccounts, customInquiries] = await Promise.all([
      db.user.findMany({
        where: {
          OR: [
            { firstName: { contains: trimmed } },
            { lastName: { contains: trimmed } },
            { email: { contains: trimmed } },
            { phone: { contains: trimmed } },
          ],
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          addresses: {
            select: {
              street: true,
              city: true,
              state: true,
              zipCode: true,
              country: true,
            },
            take: 1,
          },
        },
        take: 5,
      }),
      (db as any).tradeAccount?.findMany?.({
        where: {
          OR: [
            { companyName: { contains: trimmed } },
            { contactName: { contains: trimmed } },
            { contactEmail: { contains: trimmed } },
          ],
        },
        select: {
          id: true,
          companyName: true,
          contactName: true,
          contactEmail: true,
          phone: true,
          country: true,
          vatNumber: true,
          businessType: true,
        },
        take: 5,
      }) || Promise.resolve([]),
      db.customInquiry.findMany({
        where: {
          OR: [
            { name: { contains: trimmed } },
            { email: { contains: trimmed } },
          ],
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          clientType: true,
          patternVision: true,
        },
        take: 5,
      }),
    ]);

    const results: any[] = [];

    for (const t of tradeAccounts || []) {
      results.push({
        id: `trade_${t.id}`,
        tradeAccountId: t.id,
        name: t.contactName || t.companyName,
        company: t.companyName,
        email: t.contactEmail,
        phone: t.phone || null,
        country: t.country || "US",
        taxId: t.vatNumber || null,
        buyerType: t.businessType === "INTERIOR_DESIGN" ? "INTERIOR_DESIGNER" : "WHOLESALE",
        source: "Trade Account",
      });
    }

    for (const u of users) {
      const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email;
      const addr = u.addresses?.[0];
      results.push({
        id: `user_${u.id}`,
        userId: u.id,
        name: fullName,
        company: null,
        email: u.email,
        phone: u.phone || null,
        country: addr?.country || "US",
        taxId: null,
        buyerType: "RETAIL",
        shippingAddress: addr ? { addressLine1: addr.street, city: addr.city, state: addr.state, postalCode: addr.zipCode, country: addr.country } : null,
        source: "Customer",
      });
    }

    for (const c of customInquiries) {
      results.push({
        id: `custom_${c.id}`,
        name: c.name,
        company: null,
        email: c.email,
        phone: c.phone || null,
        country: "US",
        taxId: null,
        buyerType: "RETAIL",
        source: "Custom Inquiry",
        sourceType: "CustomInquiry",
        sourceId: c.id,
      });
    }

    return results.slice(0, 8);
  } catch (error) {
    console.error("Error searching buyers:", error);
    return [];
  }
}

export async function getQuotationLiveRatesAction() {
  await requireAdmin();
  try {
    const { getLiveFxRates } = await import("@/lib/currency/fx");
    const rates = await getLiveFxRates();
    return { success: true, rates };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch live FX rates" };
  }
}

/**
 * Direct file upload server action for quotation buyer design references.
 * Uploads directly to Cloudinary without depending on client-side iframes or third-party cookies.
 */
export async function uploadQuotationReferenceImageAction(formData: FormData) {
  try {
    await requireAdmin();
    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No file provided." };
    }

    if (!file.type.startsWith("image/")) {
      return {
        success: false,
        error: "Only image files (JPEG, PNG, WEBP, AVIF) are accepted.",
      };
    }

    if (file.size > 12 * 1024 * 1024) {
      return { success: false, error: "File exceeds 12MB limit." };
    }

    const cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
      process.env.CLOUD_NAME ||
      process.env.NEW_CLOUD_NAME ||
      "ibqqiajv";
    const apiKey = process.env.API_KEY || process.env.NEW_API_KEY;
    const apiSecret = process.env.API_SECRET || process.env.NEW_API_SECRET;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // If server has API Key + Secret, use Cloudinary v2 SDK uploader
    if (apiKey && apiSecret) {
      const cloudinary = (await import("cloudinary")).v2;
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });

      const uploadResult = await new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "KnotiqRugs/quotations",
            transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto:good" }],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(buffer);
      });

      return {
        success: true,
        url: uploadResult.secure_url || uploadResult.url,
      };
    }

    // Unsigned upload fallback
    const unsignedFormData = new FormData();
    const blob = new Blob([buffer], { type: file.type });
    unsignedFormData.append("file", blob, file.name);
    unsignedFormData.append("upload_preset", "splendid_preset");

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: unsignedFormData,
    });

    const data = await res.json();
    if (!res.ok || !data.secure_url) {
      throw new Error(data.error?.message || "Failed to upload image to Cloudinary");
    }

    return {
      success: true,
      url: data.secure_url,
    };
  } catch (err: any) {
    console.error("Direct quotation image upload failed:", err);
    return {
      success: false,
      error: err.message || "Failed to upload image.",
    };
  }
}

