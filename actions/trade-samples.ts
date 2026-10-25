"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireTradeApproved } from "@/lib/trade-auth";
import { sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";
import crypto from "crypto";
import { z } from "zod";

const SampleItemSchema = z.object({
  title: z.string().min(1, "Sample title is required").max(150),
  craft: z.string().min(1, "Craft type is required").max(80),
  material: z.string().min(1, "Material specification is required").max(100),
  colorway: z.string().max(80).optional().nullable(),
});

const SampleRequestSchema = z.object({
  items: z.array(SampleItemSchema).min(1, "Please select at least one material swatch").max(10, "Maximum 10 sample swatches per request"),
  shippingName: z.string().min(2, "Recipient name is required").max(100),
  shippingStreet: z.string().min(5, "Delivery street address is required").max(200),
  shippingCity: z.string().min(2, "City is required").max(100),
  shippingState: z.string().max(100).optional().nullable(),
  shippingCountry: z.string().min(2, "Country is required").max(100),
  shippingZip: z.string().min(2, "Postal code is required").max(30),
  shippingPhone: z.string().min(6, "Contact phone is required").max(35),
  notes: z.string().max(1000).optional().nullable(),
});

export type SubmitSampleInput = z.infer<typeof SampleRequestSchema>;

async function generateUniqueSampleNumber(prisma: any): Promise<string> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  for (let attempt = 0; attempt < 10; attempt++) {
    const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
    const candidate = `SMP-${dateStr}-${randomHex}`;
    const existing = await prisma.sampleRequest.findUnique({
      where: { requestNumber: candidate },
      select: { id: true },
    }).catch(() => null);
    if (!existing) return candidate;
  }
  return `SMP-${dateStr}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function submitSampleRequest(rawInput: SubmitSampleInput) {
  try {
    const session = await requireTradeApproved("/trade/portal/samples");
    if (!session.tradeAccount) {
      return { success: false, message: "No active trade account found." };
    }

    // Shared rate limit: max 5 swatch requests per 15 minutes per trade account
    const rateLimit = await checkRateLimit(`sample_submit_${session.tradeAccount.id}`, {
      maxRequests: 5,
      windowSeconds: 900,
    });
    if (!rateLimit.success) {
      return {
        success: false,
        message: `Sample request rate limit exceeded. Please wait ${rateLimit.resetSeconds}s before submitting again.`,
      };
    }

    const validation = SampleRequestSchema.safeParse(rawInput);
    if (!validation.success) {
      return {
        success: false,
        message: validation.error.issues[0]?.message || "Invalid sample request form data.",
      };
    }

    const data = validation.data;
    const prisma = getTradeDb() || db;
    const requestNumber = await generateUniqueSampleNumber(prisma);

    const createdSample = await prisma.sampleRequest.create({
      data: {
        requestNumber,
        tradeAccountId: session.tradeAccount.id,
        status: "REQUESTED",
        items: data.items,
        shippingName: sanitizeText(data.shippingName, 100),
        shippingStreet: sanitizeText(data.shippingStreet, 200),
        shippingCity: sanitizeText(data.shippingCity, 100),
        shippingState: data.shippingState ? sanitizeText(data.shippingState, 100) : null,
        shippingCountry: sanitizeText(data.shippingCountry, 100),
        shippingZip: sanitizeText(data.shippingZip, 30),
        shippingPhone: sanitizePhone(data.shippingPhone),
        notes: data.notes ? sanitizeText(data.notes, 1000) : null,
      },
    });

    await prisma.tradeAuditLog.create({
      data: {
        entityType: "SAMPLE",
        entityId: createdSample.id,
        action: "REQUESTED",
        performedBy: session.user?.email || session.tradeAccount.companyName,
        note: `Sample request #${requestNumber} created for ${data.items.length} swatch(es)`,
      },
    });

    return {
      success: true,
      requestNumber,
      message: "Sample swatch dispatch order received. Your concierge will provide tracking once shipped.",
    };
  } catch (error: any) {
    console.error("❌ Error in submitSampleRequest:", error);
    return {
      success: false,
      message: error?.message || "Failed to submit sample request. Please try again.",
    };
  }
}
