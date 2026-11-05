"use server";

import { headers } from "next/headers";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { sanitizeForPublicQuoteView } from "@/lib/quotations/public-token";
import { assertValidQuoteTransition } from "@/lib/quotations/status-machine";
import { createTransporter, getSmtpConfig } from "@/lib/mail";
import { COMPANY_FACTS } from "@/lib/company-facts";

// In-memory sliding window rate limiter per IP (max 30 requests / min)
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.expiresAt) {
    rateLimitMap.set(ip, { count: 1, expiresAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) {
    return false;
  }
  entry.count++;
  return true;
}

async function getClientIpAndUa(): Promise<{ ip: string; ipHash: string; userAgent: string }> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : headerStore.get("x-real-ip") || "127.0.0.1";
  const userAgent = headerStore.get("user-agent") || "Unknown Browser";
  const ipHash = crypto.createHash("sha256").update(ip + "knotiq_salt").digest("hex").slice(0, 16);
  return { ip, ipHash, userAgent };
}

export async function getPublicQuotation(token: string) {
  try {
    const { ip } = await getClientIpAndUa();
    if (!checkRateLimit(ip)) {
      return { success: false, error: "Too many requests. Please try again in a minute." };
    }

    if (!token || typeof token !== "string" || token.length < 16) {
      return { success: false, error: "Invalid quotation token." };
    }

    const quote = await (db as any).quote.findFirst({
      where: { publicToken: token },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
        },
        versions: {
          orderBy: { versionNumber: "desc" },
        },
      },
    });

    if (!quote) {
      return { success: false, error: "Quotation not found or link has expired." };
    }

    // Auto mark as VIEWED if in SENT status
    if (quote.status === "SENT") {
      try {
        await (db as any).quote.update({
          where: { id: quote.id },
          data: {
            status: "VIEWED",
            viewedAt: quote.viewedAt || new Date(),
            viewCount: { increment: 1 },
          },
        });

        await (db as any).quoteActivity?.create?.({
          data: {
            quoteId: quote.id,
            action: "VIEWED",
            actorName: quote.buyerName || "Buyer",
            note: "Buyer viewed quotation on online portal",
          },
        });
      } catch (e) {
        console.warn("Could not track view count for quotation:", e);
      }
    } else {
      // Just increment count
      try {
        await (db as any).quote.update({
          where: { id: quote.id },
          data: {
            viewCount: { increment: 1 },
          },
        });
      } catch (e) {
        // silent
      }
    }

    const sanitized = sanitizeForPublicQuoteView(quote);
    return { success: true, quote: sanitized };
  } catch (error: any) {
    console.error("Error in getPublicQuotation:", error);
    return { success: false, error: "Unable to retrieve quotation at this time." };
  }
}

const acceptQuotationSchema = z.object({
  token: z.string().min(16),
  signerName: z.string().min(2, "Signer name must be at least 2 characters"),
  signerEmail: z.string().email("Valid email is required"),
  poNumber: z.string().optional().nullable(),
  clientReference: z.string().optional().nullable(),
  agreedToTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions to proceed",
  }),
});

export async function acceptPublicQuotation(input: z.infer<typeof acceptQuotationSchema>) {
  try {
    const { ip, ipHash, userAgent } = await getClientIpAndUa();
    if (!checkRateLimit(ip)) {
      return { success: false, error: "Too many requests. Please wait a minute." };
    }

    const validated = acceptQuotationSchema.parse(input);

    const quote = await (db as any).quote.findFirst({
      where: { publicToken: validated.token },
      include: { items: true },
    });

    if (!quote) {
      return { success: false, error: "Quotation not found or invalid token." };
    }

    // Check validity
    if (new Date(quote.validUntil).getTime() < Date.now()) {
      return {
        success: false,
        error: "This quotation has expired. Please contact us or request a revision.",
      };
    }

    assertValidQuoteTransition(quote.status, "ACCEPTED");

    const auditSnapshot = {
      signerName: validated.signerName,
      signerEmail: validated.signerEmail,
      poNumber: validated.poNumber || null,
      clientReference: validated.clientReference || null,
      acceptedAt: new Date().toISOString(),
      ipHash,
      userAgent: userAgent.slice(0, 100),
    };

    await (db as any).quote.update({
      where: { id: quote.id },
      data: {
        status: "ACCEPTED",
        reference: validated.poNumber || quote.reference,
        termsSnapshot: quote.termsSnapshot
          ? `${quote.termsSnapshot}\n\nAccepted by: ${validated.signerName} (${validated.signerEmail}) at ${new Date().toISOString()}`
          : `Accepted by: ${validated.signerName} (${validated.signerEmail}) at ${new Date().toISOString()}`,
      },
    });

    // Log Activity
    await (db as any).quoteActivity?.create?.({
      data: {
        quoteId: quote.id,
        action: "ACCEPTED",
        actorName: `${validated.signerName} (Buyer)`,
        note: `Quotation formally accepted online. PO: ${validated.poNumber || "None"}. Audit IP: ${ipHash}`,
        metadata: auditSnapshot,
      },
    });

    // Send confirmation emails
    try {
      const transporter = createTransporter();
      const smtpConfig = getSmtpConfig();

      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1F1B16; line-height: 1.6;">
          <div style="border-bottom: 2px solid #A88A4E; padding-bottom: 16px; margin-bottom: 24px;">
            <h2 style="color: #1B2A41; margin: 0;">Quotation Accepted: ${quote.quoteNumber}</h2>
            <p style="color: #7B8494; font-size: 14px; margin: 4px 0 0 0;">Knotiq Rugs Atelier Confirmation</p>
          </div>
          <p>Dear ${validated.signerName},</p>
          <p>Thank you for formally accepting Quotation <strong>${quote.quoteNumber}</strong>.</p>
          <div style="background-color: #FAF7F2; border: 1px solid #E8E2D9; padding: 16px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0;"><strong>Quotation Number:</strong> ${quote.quoteNumber}</p>
            <p style="margin: 0 0 8px 0;"><strong>Total Value:</strong> ${quote.currency} ${Number(quote.totalAmount).toLocaleString()}</p>
            <p style="margin: 0 0 8px 0;"><strong>Signer:</strong> ${validated.signerName} (${validated.signerEmail})</p>
            ${validated.poNumber ? `<p style="margin: 0 0 8px 0;"><strong>PO Number:</strong> ${validated.poNumber}</p>` : ""}
            <p style="margin: 0;"><strong>Status:</strong> ACCEPTED</p>
          </div>
          <p>Our bespoke rug team will initiate production scheduling and invoice creation shortly. If advance deposit is applicable, payment details have been provided on your formal quotation document.</p>
          <p>Warm regards,<br /><strong>Knotiq Rugs Atelier</strong><br />${COMPANY_FACTS.identity.supportEmail} | ${COMPANY_FACTS.identity.supportPhone}</p>
        </div>
      `;

      // Email buyer
      await transporter.sendMail({
        from: smtpConfig.from,
        to: validated.signerEmail,
        subject: `Confirmation: Quotation ${quote.quoteNumber} Accepted — Knotiq Rugs`,
        html: emailHtml,
      });

      // Email admin notification
      if (smtpConfig.adminEmail) {
        await transporter.sendMail({
          from: smtpConfig.from,
          to: smtpConfig.adminEmail,
          subject: `🎉 [ACCEPTED] Quotation ${quote.quoteNumber} accepted by ${validated.signerName}`,
          html: `
            <p><strong>Quotation ${quote.quoteNumber}</strong> has just been accepted online!</p>
            <p><strong>Client:</strong> ${validated.signerName} (${validated.signerEmail})</p>
            <p><strong>Company:</strong> ${quote.buyerCompany || "N/A"}</p>
            <p><strong>Total:</strong> ${quote.currency} ${Number(quote.totalAmount).toLocaleString()}</p>
            <p><strong>PO Reference:</strong> ${validated.poNumber || "None"}</p>
            <p><a href="${process.env.NEXT_PUBLIC_APP_URL || "https://knotiqrugs.com"}/admin/quotations/${quote.id}">Open Quotation in Admin Panel &rarr;</a></p>
          `,
        });
      }
    } catch (mailError) {
      console.error("Failed to send acceptance notification email:", mailError);
    }

    return {
      success: true,
      message: "Quotation accepted successfully. Confirmation email sent.",
    };
  } catch (error: any) {
    console.error("Error in acceptPublicQuotation:", error);
    return { success: false, error: error.message || "Failed to accept quotation." };
  }
}

const declineQuotationSchema = z.object({
  token: z.string().min(16),
  reason: z.string().min(1, "Please select a reason"),
  note: z.string().optional().nullable(),
});

export async function declinePublicQuotation(input: z.infer<typeof declineQuotationSchema>) {
  try {
    const { ip } = await getClientIpAndUa();
    if (!checkRateLimit(ip)) {
      return { success: false, error: "Too many requests. Please wait." };
    }

    const validated = declineQuotationSchema.parse(input);

    const quote = await (db as any).quote.findFirst({
      where: { publicToken: validated.token },
    });

    if (!quote) {
      return { success: false, error: "Quotation not found." };
    }

    assertValidQuoteTransition(quote.status, "DECLINED");

    await (db as any).quote.update({
      where: { id: quote.id },
      data: { status: "DECLINED" },
    });

    await (db as any).quoteActivity?.create?.({
      data: {
        quoteId: quote.id,
        action: "DECLINED",
        actorName: quote.buyerName || "Buyer",
        note: `Quotation declined by client. Reason: ${validated.reason}. Note: ${validated.note || "None"}`,
      },
    });

    // Notify admin
    try {
      const transporter = createTransporter();
      const smtpConfig = getSmtpConfig();
      if (smtpConfig.adminEmail) {
        await transporter.sendMail({
          from: smtpConfig.from,
          to: smtpConfig.adminEmail,
          subject: `[DECLINED] Quotation ${quote.quoteNumber} declined by client`,
          html: `<p>Quotation ${quote.quoteNumber} (${quote.buyerName}) was declined.<br /><strong>Reason:</strong> ${validated.reason}<br /><strong>Note:</strong> ${validated.note || "None"}</p>`,
        });
      }
    } catch (e) {
      console.warn("Could not email decline alert:", e);
    }

    return { success: true, message: "Thank you for your feedback." };
  } catch (error: any) {
    console.error("Error in declinePublicQuotation:", error);
    return { success: false, error: error.message || "Failed to decline quotation." };
  }
}

const requestRevisionSchema = z.object({
  token: z.string().min(16),
  notes: z.string().min(5, "Please provide change details (minimum 5 characters)"),
  requestedBy: z.string().optional().nullable(),
});

export async function requestPublicQuotationRevision(input: z.infer<typeof requestRevisionSchema>) {
  try {
    const { ip } = await getClientIpAndUa();
    if (!checkRateLimit(ip)) {
      return { success: false, error: "Too many requests. Please wait." };
    }

    const validated = requestRevisionSchema.parse(input);

    const quote = await (db as any).quote.findFirst({
      where: { publicToken: validated.token },
    });

    if (!quote) {
      return { success: false, error: "Quotation not found." };
    }

    // Status can remain VIEWED or transition to REVISION_REQUESTED
    await (db as any).quote.update({
      where: { id: quote.id },
      data: { status: "REVISION_REQUESTED" },
    });

    await (db as any).quoteActivity?.create?.({
      data: {
        quoteId: quote.id,
        action: "REVISION_REQUESTED",
        actorName: validated.requestedBy || quote.buyerName || "Buyer",
        note: `Client requested modifications: "${validated.notes}"`,
      },
    });

    // Notify admin
    try {
      const transporter = createTransporter();
      const smtpConfig = getSmtpConfig();
      if (smtpConfig.adminEmail) {
        await transporter.sendMail({
          from: smtpConfig.from,
          to: smtpConfig.adminEmail,
          subject: `📝 [CHANGES REQUESTED] Quotation ${quote.quoteNumber}`,
          html: `
            <p>The client for Quotation <strong>${quote.quoteNumber}</strong> has requested modifications:</p>
            <blockquote style="border-left: 3px solid #A88A4E; padding-left: 12px; margin: 12px 0; color: #1F1B16;">
              ${validated.notes}
            </blockquote>
            <p><a href="${process.env.NEXT_PUBLIC_APP_URL || "https://knotiqrugs.com"}/admin/quotations/${quote.id}">Open in Admin to Revise &rarr;</a></p>
          `,
        });
      }
    } catch (e) {
      console.warn("Could not email revision request alert:", e);
    }

    return { success: true, message: "Your revision request has been submitted to the atelier team." };
  } catch (error: any) {
    console.error("Error in requestPublicQuotationRevision:", error);
    return { success: false, error: error.message || "Failed to submit request." };
  }
}
