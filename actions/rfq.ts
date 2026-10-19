"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireTradeApproved, calculateTradePrice } from "@/lib/trade-auth";
import { sendRFQSubmittedEmails } from "@/lib/mail";
import { sanitizeText } from "@/lib/sanitize";
import { z } from "zod";

const RFQItemSchema = z.object({
  productId: z.string().optional().nullable(),
  productName: z.string().min(1, "Product name is required"),
  productSlug: z.string().optional().nullable(),
  productImage: z.string().optional().nullable(),
  craft: z.string().optional().nullable(),
  size: z.string().min(1, "Size is required"),
  color: z.string().optional().nullable(),
  quantity: z.number().int().min(1).default(1),
  unitPrice: z.number().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

const SubmitRFQSchema = z.object({
  items: z.array(RFQItemSchema).min(1, "RFQ basket must contain at least one item"),
  notes: z.string().max(2500).optional().nullable(),
  shippingAddress: z
    .object({
      street: z.string().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
    })
    .optional()
    .nullable(),
});

export type SubmitRFQInput = z.infer<typeof SubmitRFQSchema>;

export async function submitRFQ(rawInput: SubmitRFQInput) {
  try {
    const session = await requireTradeApproved("/trade/portal/rfq");
    if (!session.tradeAccount) {
      return { success: false, message: "No active trade account found." };
    }

    const validation = SubmitRFQSchema.safeParse(rawInput);
    if (!validation.success) {
      return {
        success: false,
        message: validation.error.issues[0]?.message || "Invalid RFQ submission data.",
      };
    }

    const { items, notes, shippingAddress } = validation.data;
    const cleanNotes = notes ? sanitizeText(notes, 2500) : null;

    // Generate unique RFQ number: RFQ-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const rfqNumber = `RFQ-${dateStr}-${randomHex}`;

    // Compute total estimated trade value
    let totalEstimated = 0;
    const rfqItemsData = items.map((item) => {
      let unitPrice = item.unitPrice || 0;
      if (unitPrice > 0) {
        const pricing = calculateTradePrice({
          retailPrice: unitPrice,
          tradeAccount: session.tradeAccount,
        });
        unitPrice = pricing.tradePrice || unitPrice;
      }
      totalEstimated += unitPrice * item.quantity;

      return {
        productId: item.productId || null,
        productName: sanitizeText(item.productName, 150),
        productSlug: item.productSlug || null,
        productImage: item.productImage || null,
        craft: item.craft ? sanitizeText(item.craft, 80) : null,
        size: sanitizeText(item.size, 50),
        color: item.color ? sanitizeText(item.color, 80) : null,
        quantity: item.quantity,
        unitPrice: unitPrice > 0 ? unitPrice : null,
        notes: item.notes ? sanitizeText(item.notes, 1000) : null,
      };
    });

    const prisma = getTradeDb() || db;

    // Create RFQ in database
    const createdRFQ = await (prisma as any).rFQ.create({
      data: {
        rfqNumber,
        tradeAccountId: session.tradeAccount.id,
        status: "SUBMITTED",
        totalEstimatedAmount: totalEstimated > 0 ? totalEstimated : null,
        currency: session.tradeAccount.currency || "USD",
        notes: cleanNotes,
        shippingAddress: shippingAddress || null,
        items: {
          create: rfqItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    // Audit log
    await (prisma as any).tradeAuditLog.create({
      data: {
        entityType: "RFQ",
        entityId: createdRFQ.id,
        action: "SUBMITTED",
        performedBy: session.user?.email || session.tradeAccount.companyName,
        note: `RFQ #${rfqNumber} created with ${rfqItemsData.length} item(s)`,
      },
    }).catch((err: any) => console.warn("Could not log RFQ audit:", err));

    // Send notifications
    sendRFQSubmittedEmails({
      rfqNumber,
      companyName: session.tradeAccount.companyName,
      contactName: session.user?.firstName || session.tradeAccount.companyName,
      contactEmail: session.user?.email || "",
      itemCount: rfqItemsData.length,
      totalEstimatedAmount: totalEstimated > 0 ? totalEstimated : null,
      currency: session.tradeAccount.currency || "USD",
    }).catch((err) => console.error("Failed to send RFQ emails:", err));

    return {
      success: true,
      rfqNumber,
      message: "Your Request for Quotation has been submitted to the Bhadohi atelier.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitRFQ:", error);
    return {
      success: false,
      message: error?.message || "Failed to submit quote request. Please try again.",
    };
  }
}
