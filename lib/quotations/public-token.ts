/**
 * Knotiq Rugs — Quotation Security, Public Tokens & Sanitization
 *
 * Enforces strict zero-leak data boundaries between admin and public buyer views.
 */

import crypto from "crypto";
import type { PublicQuoteView } from "./types";
import { getIncotermDetails } from "../incoterms";
import { numberToWords } from "./pricing";

/**
 * Generates an unguessable 128-bit cryptographic hex token for public links (/q/[token]).
 */
export function generatePublicQuoteToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

/**
 * Strips all internal admin metadata (internalNotes, margin, base costs, user IDs)
 * and formats a clean, public-ready quotation view for buyers.
 */
export function sanitizeForPublicQuoteView(quote: any): PublicQuoteView {
  const isExpired =
    new Date(quote.validUntil).getTime() < Date.now() &&
    quote.status !== "ACCEPTED";

  const incotermInfo = getIncotermDetails(quote.incoterm || "DAP");
  const currency = (quote.currency || "USD").toUpperCase();
  const totalAmount = Number(quote.totalAmount || 0);

  return {
    publicToken: quote.publicToken,
    quoteNumber: quote.quoteNumber,
    version: quote.version || 1,
    status: quote.status,
    issueDate: quote.issueDate
      ? new Date(quote.issueDate).toISOString()
      : quote.createdAt
      ? new Date(quote.createdAt).toISOString()
      : new Date().toISOString(),
    validUntil: quote.validUntil
      ? new Date(quote.validUntil).toISOString()
      : new Date(Date.now() + 14 * 86400000).toISOString(),
    isExpired,
    buyerName: quote.buyerName || "Valued Client",
    buyerCompany: quote.buyerCompany || null,
    buyerCountry: quote.buyerCountry || "US",
    projectName: quote.projectName || null,
    reference: quote.reference || null,
    currency,
    subtotalAmount: Number(quote.subtotalAmount || 0),
    discountAmount: Number(quote.discountAmount || 0),
    packingCharge: Number(quote.packingCharge || 0),
    shippingAmount: Number(quote.shippingAmount || 0),
    insuranceAmount: Number(quote.insuranceAmount || 0),
    taxMode: quote.taxMode || "EXPORT_ZERO_RATED",
    taxRate: Number(quote.taxRate || 0),
    taxAmount: Number(quote.taxAmount || 0),
    totalAmount,
    totalInWords: numberToWords(totalAmount, currency),
    incoterm: quote.incoterm || "DAP",
    incotermDescription: incotermInfo.shortDescription,
    deliveryPort: quote.deliveryPort || null,
    leadTimeWeeks: quote.leadTimeWeeks || null,
    leadTimeDays: quote.leadTimeDays || null,
    depositPercent: quote.depositPercent || 50,
    paymentTerms: quote.paymentTerms || null,
    paymentMilestones: (quote.paymentMilestones as any) || null,
    bankDetailsSnapshot: (quote.bankDetailsSnapshot as any) || null,
    termsSnapshot: quote.termsSnapshot || null,
    coverNote: quote.coverNote || null,
    attachments: (quote.attachments as any) || null,
    pdfUrl: quote.pdfUrl || null,
    shippingAddress: (quote.shippingAddress as any) || null,
    items: (quote.items || []).map((it: any) => ({
      id: it.id,
      productName: it.productName,
      imageUrl: it.imageUrl || null,
      description: it.description || null,
      craft: it.craft || null,
      quality: it.quality || null,
      pileHeight: it.pileHeight || null,
      material: it.material || null,
      origin: it.origin || "Handmade in Bhadohi, India",
      size: it.size,
      color: it.color || null,
      isCustom: Boolean(it.isCustom),
      customSpecs: it.customSpecs || null,
      unitAreaRate: it.unitAreaRate ?? (it.customSpecs as any)?.unitAreaRate ?? null,
      areaUnit: it.areaUnit ?? (it.customSpecs as any)?.areaUnit ?? null,
      areaValue: it.areaValue ?? (it.customSpecs as any)?.areaValue ?? null,
      approxWeight: it.approxWeight ?? (it.customSpecs as any)?.approxWeight ?? null,
      quantity: Number(it.quantity) || 1,
      unitPrice: Number(it.unitPrice || it.unitTradePrice || 0),
      lineDiscount: Number(it.lineDiscount || 0),
      lineTotal: Number(it.lineTotal || it.totalPrice || 0),
      leadTimeWeeks: it.leadTimeWeeks || null,
      notes: it.notes || null,
    })),
  };
}
