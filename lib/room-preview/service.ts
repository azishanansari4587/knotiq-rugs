import crypto from "crypto";
import { db } from "@/lib/db";
import Stripe from "stripe";
import Razorpay from "razorpay";
import {
  ROOM_PREVIEW_STATUS,
  type RoomPreviewStatusType,
  canTransition,
  ROOM_PREVIEW_PRICE_USD,
  ROOM_PREVIEW_PRICE_INR,
  buildRoomPreviewWhatsAppUrl,
  getOfficialWhatsAppDigits,
  getVirtualServiceBillingDetails,
} from "./constants";
import { decryptString } from "@/lib/security/crypto-vault";
import {
  sendRoomPreviewPaymentConfirmedEmail,
  sendRoomPreviewDeliveredEmail,
} from "./emails";
import {
  getLiveFxRates,
  convertUsdToCurrency,
  formatMoney,
  toStripeMinorUnits,
} from "@/lib/currency/fx";

/**
 * Generate cryptographically secure unguessable publicId (e.g. RP-B7X9M2Q4)
 */
export function generateRoomPreviewPublicId(): string {
  const randomChars = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `RP-${randomChars}`;
}

/**
 * Generate unguessable private access token for IDOR protection
 */
export function generateAccessToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export interface CreateRoomPreviewInput {
  productId?: string | null;
  productName: string;
  productSlug?: string | null;
  productImage?: string | null;
  selectedSize?: string | null;
  customerEmail: string;
  customerName?: string | null;
  customerNote?: string | null;
  consentAccepted: boolean;
  paymentProvider: "stripe" | "razorpay";
  currency?: string;
}

/**
 * Helper to fetch payment credentials from db.paymentMethod
 */
async function getPaymentCredentials(provider: "stripe" | "razorpay") {
  const method = await db.paymentMethod.findUnique({
    where: { provider },
  });
  const creds = method?.credentials as any;
  return {
    isActive: method?.isEnabled ?? false,
    credentials: creds,
  };
}

/**
 * Initialize Stripe client with decrypted credentials
 */
export async function getStripeClient(): Promise<{ stripe: Stripe; webhookSecret?: string; publishableKey?: string }> {
  const { credentials } = await getPaymentCredentials("stripe");
  const secretKey = credentials?.secretKey
    ? decryptString(credentials.secretKey)
    : process.env.STRIPE_SECRET_KEY;
  const webhookSecret = credentials?.webhookSecret
    ? decryptString(credentials.webhookSecret)
    : process.env.STRIPE_WEBHOOK_SECRET;
  const publishableKey = credentials?.publishableKey
    ? decryptString(credentials.publishableKey)
    : process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  if (!secretKey) {
    throw new Error("Stripe secret key is not configured");
  }
  return {
    stripe: new Stripe(secretKey, { apiVersion: "2026-01-28.clover" }),
    webhookSecret,
    publishableKey,
  };
}

/**
 * Initialize Razorpay client
 */
async function getRazorpayClient(): Promise<{ rzp: Razorpay; keyId: string }> {
  const { credentials } = await getPaymentCredentials("razorpay");
  const keyId = credentials?.keyId
    ? decryptString(credentials.keyId)
    : process.env.RAZORPAY_KEY_ID;
  const keySecret = credentials?.keySecret
    ? decryptString(credentials.keySecret)
    : process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured");
  }
  return {
    rzp: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
  };
}

/**
 * Create a new Room Preview order in PENDING_PAYMENT state and initiate gateway intent
 */
export async function createRoomPreviewRequest(input: CreateRoomPreviewInput) {
  if (!input.customerEmail || !input.customerEmail.includes("@")) {
    throw new Error("A valid email address is required");
  }
  if (!input.productName) {
    throw new Error("Product name is required");
  }
  if (!input.consentAccepted) {
    throw new Error("You must agree to send your room photo on WhatsApp to proceed");
  }

  // Server-authoritative pricing with live FX conversion
  const rawCurrency = (input.currency || (input.paymentProvider === "razorpay" ? "INR" : "USD")).toUpperCase();
  const isINR = input.paymentProvider === "razorpay" || rawCurrency === "INR";
  const currency = isINR ? "INR" : rawCurrency;
  const fxRates = await getLiveFxRates();
  const amount = isINR ? ROOM_PREVIEW_PRICE_INR : convertUsdToCurrency(ROOM_PREVIEW_PRICE_USD, currency, fxRates);
  const formattedAmount = formatMoney(amount, currency);

  let publicId = generateRoomPreviewPublicId();
  // Ensure uniqueness
  let collision = await (db as any).roomPreviewRequest.findUnique({ where: { publicId } });
  while (collision) {
    publicId = generateRoomPreviewPublicId();
    collision = await (db as any).roomPreviewRequest.findUnique({ where: { publicId } });
  }

  const accessToken = generateAccessToken();

  // Create database record
  const request = await (db as any).roomPreviewRequest.create({
    data: {
      publicId,
      productId: input.productId || null,
      productName: input.productName,
      productSlug: input.productSlug || null,
      productImage: input.productImage || null,
      selectedSize: input.selectedSize || null,
      customerEmail: input.customerEmail.trim().toLowerCase(),
      customerName: input.customerName?.trim() || null,
      customerNote: input.customerNote?.trim() || null,
      consentAccepted: true,
      amount,
      currency,
      status: ROOM_PREVIEW_STATUS.PENDING_PAYMENT,
      paymentProvider: input.paymentProvider,
      accessToken,
      events: {
        create: {
          toStatus: ROOM_PREVIEW_STATUS.PENDING_PAYMENT,
          actor: "customer",
          note: `Room preview order initiated for ${input.productName}`,
        },
      },
    },
  });

  // Create gateway intent/order
  let clientSecret: string | null = null;
  let paymentLinkUrl: string | null = null;
  let razorpayOrderId: string | null = null;
  let publishableKey: string | null = null;

  if (input.paymentProvider === "stripe") {
    const { stripe } = await getStripeClient();
    const minorUnits = toStripeMinorUnits(amount, currency);

    // 1. PaymentIntent for embedded elements in modal with compliant virtual service billing
    const virtualBilling = getVirtualServiceBillingDetails(currency, input.customerName, input.customerEmail);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: minorUnits,
      currency: currency.toLowerCase(),
      receipt_email: input.customerEmail,
      shipping: {
        name: virtualBilling.name,
        address: virtualBilling.address,
      },
      metadata: {
        type: "room_preview",
        roomPreviewId: request.id,
        publicId: request.publicId,
        productName: input.productName,
        currency,
        amount: String(amount),
      },
      description: `Room Preview (${formattedAmount}) - ${request.publicId} (${input.productName})`,
    });

    clientSecret = paymentIntent.client_secret;

    // 2. Stripe Checkout Session for hosted Payment Link
    try {
      const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://knotiqrugs.com";
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [{
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: `Room Preview Service — ${input.productName}`,
              description: `Visualise ${input.productName} in your room lighting within 1 hour`,
              images: input.productImage ? [input.productImage.startsWith("http") ? input.productImage : `${appBaseUrl}${input.productImage}`] : undefined,
            },
            unit_amount: minorUnits,
          },
          quantity: 1,
        }],
        mode: "payment",
        customer_email: input.customerEmail,
        success_url: `${appBaseUrl}/room-preview/${request.publicId}?token=${request.accessToken}&paid=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appBaseUrl}/room-preview/${request.publicId}?token=${request.accessToken}&cancelled=true`,
        metadata: {
          type: "room_preview",
          roomPreviewId: request.id,
          publicId: request.publicId,
          productName: input.productName,
          currency,
          amount: String(amount),
        },
      });
      paymentLinkUrl = session.url;
    } catch (sessionErr) {
      console.warn("[RoomPreview] Could not create Checkout Session payment link:", sessionErr);
    }

    await (db as any).roomPreviewRequest.update({
      where: { id: request.id },
      data: {
        paymentId: paymentIntent.id,
        paymentOrderId: paymentLinkUrl || null,
      },
    });

    publishableKey = (await getStripeClient()).publishableKey || null;
  } else if (input.paymentProvider === "razorpay") {
    const { rzp, keyId } = await getRazorpayClient();
    const amountInPaise = Math.round(ROOM_PREVIEW_PRICE_INR * 100);

    const rzpOrder = await rzp.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: request.publicId,
      notes: {
        type: "room_preview",
        roomPreviewId: request.id,
        publicId: request.publicId,
      },
    });

    razorpayOrderId = rzpOrder.id;
    publishableKey = keyId;

    await (db as any).roomPreviewRequest.update({
      where: { id: request.id },
      data: { paymentOrderId: rzpOrder.id },
    });
  }

  return {
    id: request.id,
    publicId: request.publicId,
    accessToken: request.accessToken,
    amount,
    currency,
    formattedAmount,
    clientSecret,
    paymentLinkUrl,
    razorpayOrderId,
    publishableKey,
    productName: request.productName,
    selectedSize: request.selectedSize,
  };
}

/**
 * Transition Room Preview order to PAID_AWAITING_PHOTO (Called exclusively by verified webhooks!)
 */
export async function markRoomPreviewPaid(params: {
  id?: string;
  publicId?: string;
  paymentId: string;
  paymentProvider: "stripe" | "razorpay";
  paymentOrderId?: string;
}) {
  const whereClause = params.id
    ? { id: params.id }
    : params.publicId
    ? { publicId: params.publicId }
    : null;

  if (!whereClause) {
    throw new Error("Request identifier required to mark paid");
  }

  const existing = await (db as any).roomPreviewRequest.findUnique({
    where: whereClause,
  });

  if (!existing) {
    throw new Error(`RoomPreviewRequest not found: ${JSON.stringify(whereClause)}`);
  }

  // Idempotency: If already marked paid or past, ignore duplicate webhook safely
  if (existing.status !== ROOM_PREVIEW_STATUS.PENDING_PAYMENT) {
    console.log(`[RoomPreview] Request ${existing.publicId} is already in state ${existing.status}, skipping duplicate paid event`);
    return existing;
  }

  const updated = await (db as any).roomPreviewRequest.update({
    where: { id: existing.id },
    data: {
      status: ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO,
      paidAt: new Date(),
      paymentId: params.paymentId || existing.paymentId,
      paymentOrderId: params.paymentOrderId || existing.paymentOrderId,
      events: {
        create: {
          fromStatus: existing.status,
          toStatus: ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO,
          actor: "webhook",
          note: `Payment verified via ${params.paymentProvider} webhook (${params.paymentId})`,
        },
      },
    },
  });

  // Trigger customer payment confirmation email with WhatsApp action button
  await sendRoomPreviewPaymentConfirmedEmail({
    publicId: updated.publicId,
    customerEmail: updated.customerEmail,
    customerName: updated.customerName,
    productName: updated.productName,
    selectedSize: updated.selectedSize,
    accessToken: updated.accessToken,
    productSlug: updated.productSlug,
  });

  return updated;
}

/**
 * Admin action: Customer sent room photo on WhatsApp -> Start SLA!
 */
export async function markPhotoReceived(params: {
  id: string;
  adminEmail: string;
  whatsappPhone?: string;
  notes?: string;
}) {
  const existing = await (db as any).roomPreviewRequest.findUnique({
    where: { id: params.id },
  });

  if (!existing) {
    throw new Error("Room Preview request not found");
  }

  if (existing.status !== ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO) {
    throw new Error(`Cannot mark photo received: current status is ${existing.status}`);
  }

  // Standard SLA: 2 hours from photo receipt time
  const photoReceivedAt = new Date();
  const slaDueAt = new Date(photoReceivedAt.getTime() + 2 * 60 * 60 * 1000);

  const updated = await (db as any).roomPreviewRequest.update({
    where: { id: params.id },
    data: {
      status: ROOM_PREVIEW_STATUS.PHOTO_RECEIVED,
      photoReceivedAt,
      slaDueAt,
      whatsappPhone: params.whatsappPhone?.trim() || existing.whatsappPhone,
      events: {
        create: {
          fromStatus: existing.status,
          toStatus: ROOM_PREVIEW_STATUS.PHOTO_RECEIVED,
          actor: `admin:${params.adminEmail}`,
          note: params.notes || "Photo received on WhatsApp. Visualisation work initiated (SLA timer started).",
        },
      },
    },
  });

  return updated;
}

/**
 * Admin action: Mark delivered -> Preview was sent to customer on WhatsApp!
 */
export async function markDelivered(params: {
  id: string;
  adminEmail: string;
  deliveryNotes?: string;
}) {
  const existing = await (db as any).roomPreviewRequest.findUnique({
    where: { id: params.id },
  });

  if (!existing) {
    throw new Error("Room Preview request not found");
  }

  if (
    existing.status !== ROOM_PREVIEW_STATUS.PHOTO_RECEIVED &&
    existing.status !== ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO
  ) {
    throw new Error(`Cannot mark delivered from status ${existing.status}`);
  }

  const updated = await (db as any).roomPreviewRequest.update({
    where: { id: params.id },
    data: {
      status: ROOM_PREVIEW_STATUS.DELIVERED,
      deliveredAt: new Date(),
      deliveredVia: "whatsapp",
      deliveryNotes: params.deliveryNotes?.trim() || null,
      events: {
        create: {
          fromStatus: existing.status,
          toStatus: ROOM_PREVIEW_STATUS.DELIVERED,
          actor: `admin:${params.adminEmail}`,
          note: params.deliveryNotes || "3D visual preview delivered to customer on WhatsApp",
        },
      },
    },
  });

  // Send delivery notification email with link to add rug to cart
  await sendRoomPreviewDeliveredEmail({
    publicId: updated.publicId,
    customerEmail: updated.customerEmail,
    customerName: updated.customerName,
    productName: updated.productName,
    selectedSize: updated.selectedSize,
    accessToken: updated.accessToken,
    productSlug: updated.productSlug,
  });

  return updated;
}

/**
 * Admin action: Reject & Refund (e.g. photo unusable or customer requested cancel)
 */
export async function rejectAndRefund(params: {
  id: string;
  adminEmail: string;
  reason: string;
}) {
  const existing = await (db as any).roomPreviewRequest.findUnique({
    where: { id: params.id },
  });

  if (!existing) {
    throw new Error("Room Preview request not found");
  }

  let refundId: string | null = null;

  // Process gateway refund if paid
  if (existing.paidAt && existing.paymentId) {
    try {
      if (existing.paymentProvider === "stripe") {
        const { stripe } = await getStripeClient();
        const refund = await stripe.refunds.create({
          payment_intent: existing.paymentId,
          reason: "requested_by_customer",
        });
        refundId = refund.id;
      } else if (existing.paymentProvider === "razorpay") {
        const { rzp } = await getRazorpayClient();
        const refund = await rzp.payments.refund(existing.paymentId, {
          notes: { publicId: existing.publicId, reason: params.reason },
        });
        refundId = (refund as any)?.id || null;
      }
    } catch (err: any) {
      console.error(`[RoomPreview Refund] Failed to trigger gateway refund for ${existing.publicId}:`, err);
    }
  }

  const updated = await (db as any).roomPreviewRequest.update({
    where: { id: params.id },
    data: {
      status: ROOM_PREVIEW_STATUS.REJECTED,
      rejectionReason: params.reason,
      refundId,
      refundedAt: refundId ? new Date() : null,
      events: {
        create: {
          fromStatus: existing.status,
          toStatus: ROOM_PREVIEW_STATUS.REJECTED,
          actor: `admin:${params.adminEmail}`,
          note: `Rejected & Refunded: ${params.reason}. Refund ID: ${refundId || "Manual"}`,
        },
      },
    },
  });

  return updated;
}

/**
 * Customer status query with strict IDOR token verification
 */
export async function getRoomPreviewStatus(params: {
  publicId: string;
  accessToken: string;
}) {
  if (!params.publicId || !params.accessToken) {
    return null;
  }

  const request = await (db as any).roomPreviewRequest.findFirst({
    where: {
      publicId: params.publicId,
      accessToken: params.accessToken,
    },
    select: {
      publicId: true,
      productName: true,
      productSlug: true,
      productImage: true,
      selectedSize: true,
      id: true,
      customerEmail: true,
      amount: true,
      currency: true,
      paymentId: true,
      paymentOrderId: true,
      paymentProvider: true,
      status: true,
      paidAt: true,
      photoReceivedAt: true,
      slaDueAt: true,
      deliveredAt: true,
      deliveredVia: true,
      rejectionReason: true,
      createdAt: true,
    },
  });

  if (!request) {
    return null;
  }

  // Auto-reconcile with Stripe if still PENDING_PAYMENT
  if (request.status === ROOM_PREVIEW_STATUS.PENDING_PAYMENT && request.paymentProvider === "stripe" && request.paymentId && request.paymentId.startsWith("pi_")) {
    try {
      const { stripe } = await getStripeClient();
      const pi = await stripe.paymentIntents.retrieve(request.paymentId);
      if (pi && pi.status === "succeeded") {
        await markRoomPreviewPaid({
          id: request.id,
          publicId: request.publicId,
          paymentId: pi.id,
          paymentProvider: "stripe",
        });
        request.status = ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO;
        request.paidAt = new Date();
      }
    } catch (reconcileErr) {
      // Ignore background reconciliation error
    }
  }

  // CRITICAL PRIVACY & SECURITY:
  // WhatsApp button link MUST ONLY be provided when status is PAID_AWAITING_PHOTO or later!
  // Unpaid requests NEVER receive the WhatsApp link.
  const isPaid = request.status !== ROOM_PREVIEW_STATUS.PENDING_PAYMENT;
  const whatsappUrl = isPaid
    ? buildRoomPreviewWhatsAppUrl({
        publicId: request.publicId,
        productName: request.productName,
        selectedSize: request.selectedSize,
      })
    : null;

  const formattedAmount = formatMoney(Number(request.amount), request.currency);
  const paymentLinkUrl = !isPaid && request.paymentOrderId && request.paymentOrderId.startsWith("http") ? request.paymentOrderId : null;
  return {
    ...request,
    formattedAmount,
    paymentLinkUrl,
    isPaid,
    whatsappUrl,
    officialNumber: "+971 544829117",
    officialNumberDigits: getOfficialWhatsAppDigits(),
  };
}
