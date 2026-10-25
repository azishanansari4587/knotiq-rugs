"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireTradeApproved, calculateTradePrice } from "@/lib/trade-auth";
import { sendRFQSubmittedEmails } from "@/lib/mail";
import { sanitizeText } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";
import crypto from "crypto";
import { z } from "zod";

const ShippingAddressSchema = z.object({
  street: z.string().max(200).optional().nullable(),
  city: z.string().min(2, "City must be at least 2 characters").max(100),
  state: z.string().max(100).optional().nullable(),
  country: z.string().min(2, "Country must be at least 2 characters").max(100),
  postalCode: z.string().max(30).optional().nullable(),
});

const RFQItemSchema = z.object({
  productId: z.string().optional().default("custom-item"),
  productName: z.string().min(1, "Product name is required").max(150),
  productSlug: z.string().max(200).optional().nullable(),
  productImage: z.string().max(1000).optional().nullable(),
  craft: z.string().max(80).optional().nullable(),
  size: z.string().min(1, "Size specification is required").max(50),
  color: z.string().max(80).optional().nullable(),
  quantity: z
    .number()
    .int("Quantity must be an integer")
    .min(1, "Quantity must be at least 1")
    .max(500, "Maximum order quantity per line item is 500 units")
    .default(1),
  unitPrice: z.number().optional().nullable(), // Ignored: looked up on server
  notes: z.string().max(1000).optional().nullable(),
});

const SubmitRFQSchema = z.object({
  items: z.array(RFQItemSchema).min(1, "RFQ basket must contain at least one item").max(50, "Maximum 50 line items per RFQ"),
  notes: z.string().max(2500).optional().nullable(),
  shippingAddress: ShippingAddressSchema.optional().nullable(),
});

export type SubmitRFQInput = z.infer<typeof SubmitRFQSchema>;

/**
 * Generates a collision-safe RFQ number with cryptographic randomness and retry verification
 */
async function generateUniqueRFQNumber(prisma: any): Promise<string> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  for (let attempt = 0; attempt < 10; attempt++) {
    const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
    const candidate = `RFQ-${dateStr}-${randomHex}`;
    const existing = await prisma.rFQ.findUnique({
      where: { rfqNumber: candidate },
      select: { id: true },
    }).catch(() => null);
    if (!existing) return candidate;
  }
  return `RFQ-${dateStr}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function submitRFQ(rawInput: SubmitRFQInput) {
  try {
    const session = await requireTradeApproved("/trade/portal/rfq");
    if (!session.tradeAccount) {
      return { success: false, message: "No active trade account found." };
    }

    // Shared rate limit per trade account: max 10 RFQ submissions per 15 minutes
    const rateLimit = await checkRateLimit(`rfq_submit_${session.tradeAccount.id}`, {
      maxRequests: 10,
      windowSeconds: 900,
    });
    if (!rateLimit.success) {
      return {
        success: false,
        message: `Too many quote requests. Please wait ${rateLimit.resetSeconds}s before submitting again.`,
      };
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
    const prisma = getTradeDb() || db;

    // Server-side product and variant price verification (NEVER trust client unitPrice)
    let totalEstimated = 0;
    let hasPricedItems = false;
    const verifiedItemsData: Array<{
      productId: string | null;
      productName: string;
      productSlug: string | null;
      productImage: string | null;
      craft: string | null;
      size: string;
      color: string | null;
      quantity: number;
      unitPrice: number | null;
      notes: string | null;
    }> = [];

    for (const item of items) {
      // 1. Verify product exists in active catalogue
      const product = await prisma.product.findUnique({
        where: { id: item.productId, isArchived: false },
        include: {
          variants: true,
          images: { where: { isMain: true }, take: 1 },
        },
      });

      if (!product) {
        return {
          success: false,
          message: `Item "${item.productName}" (ID: ${item.productId}) could not be verified in the active catalogue.`,
        };
      }

      // 2. Look up matching variant by size and optional color
      const matchingVariant =
        product.variants?.find(
          (v: any) =>
            v.size?.toLowerCase() === item.size.toLowerCase() &&
            (!item.color || v.color?.toLowerCase() === item.color.toLowerCase())
        ) ||
        product.variants?.find(
          (v: any) => v.size?.toLowerCase() === item.size.toLowerCase()
        ) ||
        product.variants?.[0];

      // 3. Determine trade price server-side
      let verifiedUnitPrice: number | null = null;
      const baseRetailPrice = matchingVariant?.price ? Number(matchingVariant.price) : 0;

      if (baseRetailPrice > 0) {
        const pricing = calculateTradePrice({
          retailPrice: baseRetailPrice,
          tradeAccount: session.tradeAccount,
        });
        verifiedUnitPrice = pricing.tradePrice;
        totalEstimated += (verifiedUnitPrice || 0) * item.quantity;
        hasPricedItems = true;
      }
      // If baseRetailPrice is 0 or unpriced, verifiedUnitPrice remains null ("Price on request / to be quoted")

      const primaryImage = product.images?.[0]?.url || item.productImage || null;

      verifiedItemsData.push({
        productId: product.id,
        productName: sanitizeText(product.name || item.productName, 150),
        productSlug: product.slug || item.productSlug || null,
        productImage: primaryImage,
        craft: item.craft ? sanitizeText(item.craft, 80) : null,
        size: sanitizeText(item.size, 50),
        color: item.color ? sanitizeText(item.color, 80) : null,
        quantity: item.quantity,
        unitPrice: verifiedUnitPrice,
        notes: item.notes ? sanitizeText(item.notes, 1000) : null,
      });
    }

    // Generate collision-safe RFQ number
    const rfqNumber = await generateUniqueRFQNumber(prisma);

    // Sanitize shipping address if provided
    const cleanShippingAddress = shippingAddress
      ? {
          street: sanitizeText(shippingAddress.street, 200),
          city: sanitizeText(shippingAddress.city, 100),
          state: shippingAddress.state ? sanitizeText(shippingAddress.state, 100) : null,
          country: sanitizeText(shippingAddress.country, 100),
          postalCode: sanitizeText(shippingAddress.postalCode, 30),
        }
      : null;

    // Create RFQ in database
    const createdRFQ = await prisma.rFQ.create({
      data: {
        rfqNumber,
        tradeAccountId: session.tradeAccount.id,
        status: "SUBMITTED",
        totalEstimatedAmount: hasPricedItems && totalEstimated > 0 ? totalEstimated : null,
        currency: session.tradeAccount.currency || "USD",
        notes: cleanNotes,
        shippingAddress: cleanShippingAddress,
        items: {
          create: verifiedItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    // Audit log entry
    await prisma.tradeAuditLog.create({
      data: {
        entityType: "RFQ",
        entityId: createdRFQ.id,
        action: "SUBMITTED",
        performedBy: session.user?.email || session.tradeAccount.companyName,
        note: `RFQ #${rfqNumber} submitted with ${verifiedItemsData.length} verified item(s). Estimated total: ${hasPricedItems ? `${session.tradeAccount.currency} ${totalEstimated}` : "To be quoted"}`,
      },
    });

    // Send notification emails
    sendRFQSubmittedEmails({
      rfqNumber,
      companyName: session.tradeAccount.companyName,
      contactName: session.user?.firstName || session.tradeAccount.companyName,
      contactEmail: session.user?.email || "",
      itemCount: verifiedItemsData.length,
      totalEstimatedAmount: hasPricedItems && totalEstimated > 0 ? totalEstimated : null,
      currency: session.tradeAccount.currency || "USD",
    }).catch((err) => console.error("Failed to send RFQ emails:", err));

    return {
      success: true,
      rfqNumber,
      message: "Your Request for Quotation has been submitted to the Bhadohi atelier desk.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitRFQ:", error);
    return {
      success: false,
      message: error?.message || "Failed to submit quote request. Please try again.",
    };
  }
}
