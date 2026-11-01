import { COMPANY_FACTS } from "@/lib/company-facts";

export const ROOM_PREVIEW_STATUS = {
  PENDING_PAYMENT: "PENDING_PAYMENT",
  PAID_AWAITING_PHOTO: "PAID_AWAITING_PHOTO",
  PHOTO_RECEIVED: "PHOTO_RECEIVED",
  DELIVERED: "DELIVERED",
  REFUND_PENDING: "REFUND_PENDING",
  REFUNDED: "REFUNDED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
} as const;

export type RoomPreviewStatusType =
  (typeof ROOM_PREVIEW_STATUS)[keyof typeof ROOM_PREVIEW_STATUS];

/**
 * Valid state transition graph to block illegal transitions.
 */
export const ALLOWED_TRANSITIONS: Record<RoomPreviewStatusType, RoomPreviewStatusType[]> = {
  PENDING_PAYMENT: ["PAID_AWAITING_PHOTO", "CANCELLED", "EXPIRED"],
  PAID_AWAITING_PHOTO: ["PHOTO_RECEIVED", "EXPIRED", "REFUND_PENDING", "CANCELLED"],
  PHOTO_RECEIVED: ["DELIVERED", "REJECTED", "REFUND_PENDING"],
  DELIVERED: [], // Terminal success
  REJECTED: ["REFUND_PENDING", "REFUNDED"],
  REFUND_PENDING: ["REFUNDED"],
  REFUNDED: [], // Terminal
  CANCELLED: ["REFUND_PENDING", "REFUNDED"],
  EXPIRED: ["REFUND_PENDING", "REFUNDED"],
};

export function canTransition(from: RoomPreviewStatusType, to: RoomPreviewStatusType): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

// Server-authoritative fixed prices
export const ROOM_PREVIEW_PRICE_USD = 2.0;
export const ROOM_PREVIEW_PRICE_INR = 175.0; // ~$2 USD equivalent
export const ROOM_PREVIEW_PRICE_AED = 7.5; // ~$2 USD equivalent

/**
 * Clean digits only representation of official WhatsApp phone.
 * (Stripping '+', spaces, dashes).
 */
export function getOfficialWhatsAppDigits(): string {
  const raw = COMPANY_FACTS?.identity?.whatsappNumber || COMPANY_FACTS?.identity?.supportPhone || "+971 544829117";
  return raw.replace(/\D/g, "");
}

export const ROOM_PREVIEW_DISCLAIMER =
  "Illustrative visualisation. Actual colour, pile and scale may vary slightly.";

export const ROOM_PREVIEW_CONSENT_TEXT =
  "I understand I will send my room photo to Knotiq Rugs on WhatsApp and allow its use only to create my preview.";

/**
 * Builds the customer wa.me link with prefilled request ID, product, and size.
 * STRICT PRIVACY: NEVER include customer email or personal PII in the prefilled text.
 */
export function buildRoomPreviewWhatsAppUrl(params: {
  publicId: string;
  productName: string;
  selectedSize?: string | null;
  officialNumberDigits?: string;
}): string {
  const phone = params.officialNumberDigits || getOfficialWhatsAppDigits();
  const sizeLine = params.selectedSize ? `Size: ${params.selectedSize.trim()}` : "Size: Standard";
  const lines = [
    `Hi Knotiq Rugs! Here is my room photo for Room Preview.`,
    ``,
    `Request ID: ${params.publicId}`,
    `Product: ${params.productName.trim()}`,
    sizeLine,
    ``,
    `Here is my room photo. Please visualize this rug in my room.`,
  ];
  const text = lines.join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Prepares the ready-to-copy WhatsApp reply template for the interior design team.
 */
export function buildAdminWhatsAppReplyTemplate(params: {
  customerName?: string | null;
  productName: string;
  selectedSize?: string | null;
  productUrl?: string | null;
}): string {
  const greeting = params.customerName?.trim() ? `Hi ${params.customerName.trim()}!` : "Hi there!";
  const sizeText = params.selectedSize ? ` in size ${params.selectedSize}` : "";
  const productLink = params.productUrl || "https://www.knotiqrugs.com/rugs";

  return `${greeting} 👋

Here is your room visualisation preview for "${params.productName}"${sizeText}.

[📎 Please attach preview image here]

*Note:* ${ROOM_PREVIEW_DISCLAIMER}

Love how this rug looks in your space? You can order it directly with free worldwide shipping:
${productLink}

Please let us know if you would like to test another rug or need any custom scale adjustments!`;
}
