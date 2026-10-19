"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireTradeApproved } from "@/lib/trade-auth";
import { sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { z } from "zod";

const SampleItemSchema = z.object({
  title: z.string().min(1, "Sample title is required"),
  craft: z.string().min(1, "Craft type is required"),
  material: z.string().min(1, "Material specification is required"),
  colorway: z.string().optional().nullable(),
});

const SampleRequestSchema = z.object({
  items: z.array(SampleItemSchema).min(1, "Please select at least one material swatch"),
  shippingName: z.string().min(2, "Recipient name is required"),
  shippingStreet: z.string().min(5, "Delivery street address is required"),
  shippingCity: z.string().min(2, "City is required"),
  shippingState: z.string().optional().nullable(),
  shippingCountry: z.string().min(2, "Country is required"),
  shippingZip: z.string().min(2, "Postal code is required"),
  shippingPhone: z.string().min(6, "Contact phone is required"),
  notes: z.string().max(1000).optional().nullable(),
});

export type SubmitSampleInput = z.infer<typeof SampleRequestSchema>;

export async function submitSampleRequest(rawInput: SubmitSampleInput) {
  try {
    const session = await requireTradeApproved("/trade/portal/samples");
    if (!session.tradeAccount) {
      return { success: false, message: "No active trade account found." };
    }

    const validation = SampleRequestSchema.safeParse(rawInput);
    if (!validation.success) {
      return {
        success: false,
        message: validation.error.issues[0]?.message || "Invalid sample request form data.",
      };
    }

    const data = validation.data;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const requestNumber = `SMP-${dateStr}-${randomHex}`;

    const prisma = getTradeDb() || db;

    const createdSample = await (prisma as any).sampleRequest.create({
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

    await (prisma as any).tradeAuditLog.create({
      data: {
        entityType: "SAMPLE",
        entityId: createdSample.id,
        action: "REQUESTED",
        performedBy: session.user?.email || session.tradeAccount.companyName,
        note: `Sample request #${requestNumber} created for ${data.items.length} swatch(es)`,
      },
    }).catch((err: any) => console.warn("Could not log sample request audit:", err));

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
