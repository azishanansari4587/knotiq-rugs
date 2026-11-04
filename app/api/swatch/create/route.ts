import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { db } from "@/lib/db";
import { sanitizeEmail, sanitizeText, sanitizePhone } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";
import { decryptString } from "@/lib/security/crypto-vault";
import { resolveCountryCode } from "@/lib/incoterms";
import {
  getLiveFxRates,
  convertUsdToCurrency,
  formatMoney,
  toStripeMinorUnits,
} from "@/lib/currency/fx";

export const runtime = "nodejs";

export const SWATCH_PRICE_USD = 45.0; // $45.00 USD

const CreateSwatchSchema = z.object({
  productId: z.string().optional().nullable(),
  productName: z.string().min(1, "Product name is required"),
  color: z.string().optional().nullable(),
  clientName: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional().nullable(),
  address: z.string().min(1, "Street address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().optional().nullable(),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().min(1, "Country is required"),
  notes: z.string().max(1000).optional().nullable(),
  currency: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateSwatchSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Validation failed";
      return NextResponse.json({ error: firstIssue, details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;
    const cleanEmail = sanitizeEmail(data.email);
    const cleanClientName = sanitizeText(data.clientName, 100);
    const cleanProductName = sanitizeText(data.productName, 150);
    const cleanColor = data.color ? sanitizeText(data.color, 80) : "As Pictured / Natural";
    const cleanPhone = data.phone ? sanitizePhone(data.phone) : null;
    const cleanAddress = sanitizeText(data.address, 200);
    const cleanCity = sanitizeText(data.city, 80);
    const cleanState = data.state ? sanitizeText(data.state, 80) : "";
    const cleanPostalCode = sanitizeText(data.postalCode, 40);
    const cleanCountry = sanitizeText(data.country, 80);
    const cleanNotes = data.notes ? sanitizeText(data.notes, 1000) : null;

    // Rate limiting submissions per email (max 5 per 10 minutes)
    const rateLimit = await checkRateLimit(`swatch_create_${cleanEmail}`, { maxRequests: 5, windowSeconds: 600 });
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: `Too many swatch requests. Please wait ${rateLimit.resetSeconds}s before trying again.` },
        { status: 429 }
      );
    }

    const targetCurrency = (data.currency || "USD").toUpperCase();
    const fxRates = await getLiveFxRates();
    const convertedAmount = convertUsdToCurrency(SWATCH_PRICE_USD, targetCurrency, fxRates);
    const formattedAmount = formatMoney(convertedAmount, targetCurrency);
    const minorUnits = toStripeMinorUnits(convertedAmount, targetCurrency);

    const names = cleanClientName.trim().split(" ");
    const firstName = names[0] || cleanClientName;
    const lastName = names.slice(1).join(" ") || "Client";

    const orderDetails = `
SAMPLE SWATCH ORDER (18" x 18" Physical Strike-off)
Product: ${cleanProductName}
Colorway: ${cleanColor}
Product ID: ${data.productId || "N/A"}
Courier Fee: ${formattedAmount} (100% credited against bespoke rug purchase)
Status: PENDING_PAYMENT

Delivery Address:
${cleanAddress}
${cleanCity}, ${cleanState} ${cleanPostalCode}
${cleanCountry}
Phone: ${cleanPhone || "Not provided"}

Client Notes: ${cleanNotes || "None"}
    `.trim();

    // 1. Save record in database with UNREAD status
    const inquiry = await db.contactInquiry.create({
      data: {
        firstName,
        lastName,
        email: cleanEmail,
        phone: cleanPhone,
        inquiryType: "SWATCH_ORDER",
        city: cleanCity,
        state: `${cleanState}, ${cleanCountry}`.trim(),
        message: orderDetails,
        status: "UNREAD",
      },
    });

    // 2. Fetch Stripe credentials
    const stripeConfig = await db.paymentMethod.findUnique({
      where: { provider: "stripe" },
    });

    const credentials = stripeConfig?.credentials as { publishableKey?: string; secretKey?: string } | null;
    const secretKey = credentials?.secretKey
      ? decryptString(credentials.secretKey)
      : process.env.STRIPE_SECRET_KEY;
    const publishableKey = credentials?.publishableKey
      ? decryptString(credentials.publishableKey)
      : process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

    if (!secretKey) {
      console.error("[Swatch Create] Stripe secretKey not configured");
      return NextResponse.json({ error: "Stripe configuration is missing" }, { status: 500 });
    }

    const stripe = new Stripe(secretKey, {
      apiVersion: "2026-01-28.clover",
    });

    const destCountryIso = resolveCountryCode(cleanCountry);

    // 3. Create Stripe PaymentIntent in target currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: minorUnits,
      currency: targetCurrency.toLowerCase(),
      receipt_email: cleanEmail,
      description: `Sample Swatch Order (${formattedAmount}) - ${cleanProductName} (${cleanColor})`,
      shipping: {
        name: cleanClientName,
        phone: cleanPhone || undefined,
        address: {
          line1: cleanAddress,
          city: cleanCity,
          state: cleanState,
          postal_code: cleanPostalCode,
          country: destCountryIso,
        },
      },
      metadata: {
        type: "swatch_order",
        inquiryId: inquiry.id,
        productId: data.productId || "",
        productName: cleanProductName,
        colorway: cleanColor,
        clientName: cleanClientName,
        currency: targetCurrency,
        amount: String(convertedAmount),
      },
    });

    return NextResponse.json({
      success: true,
      inquiryId: inquiry.id,
      clientSecret: paymentIntent.client_secret,
      publishableKey,
      amount: convertedAmount,
      currency: targetCurrency,
      formattedAmount,
    });
  } catch (err: any) {
    console.error("[Swatch Create Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to initiate swatch payment" },
      { status: 500 }
    );
  }
}

