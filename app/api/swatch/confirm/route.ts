import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { db } from "@/lib/db";
import { decryptString } from "@/lib/security/crypto-vault";
import { sendAutoReplyEmail, sendAdminNotification } from "@/lib/mail";
import { escapeHtml } from "@/lib/sanitize";

export const runtime = "nodejs";

const ConfirmSwatchSchema = z.object({
  inquiryId: z.string().min(1, "Inquiry ID is required"),
  paymentIntentId: z.string().min(1, "Payment intent ID is required"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ConfirmSwatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid confirmation parameters" }, { status: 400 });
    }

    const { inquiryId, paymentIntentId } = parsed.data;

    // 1. Fetch Stripe configuration
    const stripeConfig = await db.paymentMethod.findUnique({
      where: { provider: "stripe" },
    });

    const credentials = stripeConfig?.credentials as { secretKey?: string } | null;
    const secretKey = credentials?.secretKey
      ? decryptString(credentials.secretKey)
      : process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json({ error: "Stripe configuration missing" }, { status: 500 });
    }

    const stripe = new Stripe(secretKey, {
      apiVersion: "2026-01-28.clover",
    });

    // 2. Retrieve PaymentIntent from Stripe to verify success
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json(
        { error: `Payment is not completed. Current status: ${paymentIntent.status}` },
        { status: 400 }
      );
    }

    // 3. Update database record
    const inquiry = await db.contactInquiry.findUnique({
      where: { id: inquiryId },
    });

    if (!inquiry) {
      return NextResponse.json({ error: "Swatch inquiry record not found" }, { status: 404 });
    }

    const isAlreadyPaid = inquiry.inquiryType === "SWATCH_ORDER_PAID" || inquiry.message.includes("PAYMENT CONFIRMED");

    if (!isAlreadyPaid) {
      const updatedMessage = `${inquiry.message}\n\nPAYMENT CONFIRMED:
Payment Provider: Stripe
Payment Intent ID: ${paymentIntent.id}
Amount Paid: $45.00 USD
Paid At: ${new Date().toISOString()}`.trim();

      await db.contactInquiry.update({
        where: { id: inquiryId },
        data: {
          inquiryType: "SWATCH_ORDER_PAID",
          status: "UNREAD",
          message: updatedMessage,
        },
      });

      // Send auto-reply to customer
      try {
        await sendAutoReplyEmail({
          userEmail: inquiry.email,
          userName: inquiry.firstName,
        });
      } catch (err) {
        console.warn("Could not send customer swatch confirmation email:", err);
      }

      // Send admin notification
      try {
        await sendAdminNotification({
          firstName: escapeHtml(inquiry.firstName),
          lastName: escapeHtml(inquiry.lastName),
          email: escapeHtml(inquiry.email),
          phone: inquiry.phone ? escapeHtml(inquiry.phone) : undefined,
          inquiryType: "PAID_SWATCH_ORDER",
          city: escapeHtml(inquiry.city),
          state: escapeHtml(inquiry.state),
          message: escapeHtml(updatedMessage),
        });
      } catch (err) {
        console.warn("Could not send admin swatch notification email:", err);
      }
    }

    return NextResponse.json({
      success: true,
      inquiryId,
      status: "PAID",
      amount: 45.0,
      paymentId: paymentIntent.id,
    });
  } catch (err: any) {
    console.error("[Swatch Confirm Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to confirm swatch payment" },
      { status: 500 }
    );
  }
}

