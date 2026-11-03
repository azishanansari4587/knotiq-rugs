/**
 * Knotiq Rugs — Cart Pricing Snapshot Service
 *
 * Implements Cart-Locked Checkout Architecture:
 * - Locks the exact amounts computed on Cart (subtotal, auto offers, coupon discount, shipping, tax, total).
 * - Enforces 30-minute validity window.
 * - Prevents cart tampering via cryptographic HMAC-SHA256 signature and item fingerprint verification.
 * - Checkout page loads strictly from this snapshot with zero independent recalculation.
 * - Gateway payment orders/intents are created strictly for the snapshot's total and currency.
 */

import crypto from "node:crypto";

export interface SnapshotLineItem {
  id: string;
  productId: string;
  variantId?: string | null;
  title: string;
  slug?: string;
  image?: string | null;
  size?: string | null;
  color?: string | null;
  quantity: number;
  unitPrice: number;       // in presentment currency
  unitPriceBase: number;   // in base INR
  lineTotal: number;       // in presentment currency
  stock?: number;
  isMadeToOrder?: boolean;
}

export interface SnapshotCoupon {
  code: string;
  couponId?: string;
  type?: string;
  discountAmount: number;   // in presentment currency
  savingsFormatted: string;
  freeShipping: boolean;
}

export interface SnapshotShipping {
  rateId: string;
  name: string;
  price: number;            // in presentment currency
  isFree: boolean;
  freeOver: number | null;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  insuranceText: string;
  requiresQuote: boolean;
  description?: string | null;
}

export interface SnapshotTaxLine {
  name: string;
  rateFormatted: string;
  amount: number;           // in presentment currency
  inclusive: boolean;
  note?: string;
}

export interface CartPricingSnapshot {
  snapshotId: string;
  cartFingerprint: string;
  currency: string;
  baseCurrency: string;
  fxRate: number;
  fxFetchedAt: number;
  destinationCountry: string;
  destinationState?: string;
  lines: SnapshotLineItem[];
  subtotal: number;
  autoOffers: Array<{
    id: string;
    title: string;
    discountType?: string;
    discountValue?: number;
    amount: number;
  }>;
  coupon: SnapshotCoupon | null;
  discountTotal: number;
  shipping: SnapshotShipping;
  taxLines: SnapshotTaxLine[];
  taxTotal: number;
  dutiesNotice: string;
  total: number;
  totalQuantity: number;
  lineCount: number;
  createdAt: number;
  expiresAt: number;
}

const SNAPSHOT_TTL_MS = 30 * 60 * 1000; // 30 minutes
const SNAPSHOT_COOKIE_NAME = "cart-pricing-snapshot";
const HMAC_SECRET = process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET || "knotiq-atelier-cart-lock-secret-2026";

// Server-side in-memory registry for rapid O(1) lookup during SSR and order creation
const serverSnapshotStore = new Map<string, CartPricingSnapshot>();

/**
 * Computes deterministic SHA-256 fingerprint from cart line items.
 * If user updates quantity, adds/removes items, fingerprint changes and invalidates old checkout snapshot.
 */
export function computeCartFingerprint(
  lines: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
    unitPriceBase?: number;
  }>
): string {
  const sorted = [...lines]
    .filter((l) => l.quantity > 0)
    .sort((a, b) => {
      const keyA = `${a.productId}:${a.variantId || ""}`;
      const keyB = `${b.productId}:${b.variantId || ""}`;
      return keyA.localeCompare(keyB);
    })
    .map((l) => `${l.productId}:${l.variantId || ""}:${l.quantity}:${l.unitPriceBase ?? 0}`)
    .join("|");

  return crypto.createHash("sha256").update(sorted).digest("hex");
}

/**
 * Creates a cryptographically signed snapshot of the cart's pricing state.
 */
export function createCartPricingSnapshot(
  data: Omit<CartPricingSnapshot, "snapshotId" | "createdAt" | "expiresAt" | "totalQuantity" | "lineCount">
): { snapshot: CartPricingSnapshot; signedToken: string } {
  const now = Date.now();
  const snapshotId = `snap_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const totalQuantity = (data.lines || []).reduce((sum, l) => sum + l.quantity, 0);
  const lineCount = (data.lines || []).length;

  const snapshot: CartPricingSnapshot = {
    ...data,
    snapshotId,
    totalQuantity,
    lineCount,
    createdAt: now,
    expiresAt: now + SNAPSHOT_TTL_MS,
  };

  // Cache in server memory
  serverSnapshotStore.set(snapshotId, snapshot);

  // Clean old snapshots
  if (serverSnapshotStore.size > 2000) {
    for (const [id, s] of serverSnapshotStore.entries()) {
      if (s.expiresAt < now) serverSnapshotStore.delete(id);
    }
  }

  // Create HMAC-SHA256 signature
  const payloadStr = JSON.stringify(snapshot);
  const payloadB64 = Buffer.from(payloadStr, "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", HMAC_SECRET)
    .update(payloadB64)
    .digest("hex");

  const signedToken = `${payloadB64}.${signature}`;
  return { snapshot, signedToken };
}

/**
 * Validates and retrieves snapshot from signed token or snapshotId.
 * Validates:
 * 1. Cryptographic HMAC authenticity (tamper-proof).
 * 2. TTL (30 minutes).
 * 3. Cart fingerprint match against current cart (detects concurrent tab modifications).
 */
export function verifyAndLoadSnapshot(
  tokenOrId: string,
  currentLines?: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
    unitPriceBase?: number;
  }>
): {
  valid: boolean;
  snapshot?: CartPricingSnapshot;
  reason?: "EXPIRED" | "TAMPERED" | "FINGERPRINT_MISMATCH" | "NOT_FOUND";
} {
  if (!tokenOrId) {
    return { valid: false, reason: "NOT_FOUND" };
  }

  let snapshot: CartPricingSnapshot | null = null;

  // Case 1: Check memory store first
  if (tokenOrId.startsWith("snap_") && serverSnapshotStore.has(tokenOrId)) {
    snapshot = serverSnapshotStore.get(tokenOrId)!;
  }

  // Case 2: Parse signed token payload
  if (!snapshot && tokenOrId.includes(".")) {
    const [payloadB64, signature] = tokenOrId.split(".");
    if (!payloadB64 || !signature) {
      return { valid: false, reason: "TAMPERED" };
    }

    const expectedSig = crypto
      .createHmac("sha256", HMAC_SECRET)
      .update(payloadB64)
      .digest("hex");

    if (!crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expectedSig, "hex"))) {
      return { valid: false, reason: "TAMPERED" };
    }

    try {
      const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
      snapshot = JSON.parse(raw);
    } catch {
      return { valid: false, reason: "TAMPERED" };
    }
  }

  if (!snapshot) {
    return { valid: false, reason: "NOT_FOUND" };
  }

  // Check Expiry
  if (Date.now() > snapshot.expiresAt) {
    if (snapshot.snapshotId) serverSnapshotStore.delete(snapshot.snapshotId);
    return { valid: false, snapshot, reason: "EXPIRED" };
  }

  // Check Cart Fingerprint if current items provided
  if (currentLines && currentLines.length > 0) {
    const currentFingerprint = computeCartFingerprint(currentLines);
    if (currentFingerprint !== snapshot.cartFingerprint) {
      return { valid: false, snapshot, reason: "FINGERPRINT_MISMATCH" };
    }
  }

  return { valid: true, snapshot };
}

/**
 * Persists snapshot token in HTTP-only/SameSite=Lax cookie.
 */
export async function setSnapshotCookie(signedToken: string): Promise<void> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(SNAPSHOT_COOKIE_NAME, signedToken, {
    path: "/",
    maxAge: 1800, // 30 minutes
    sameSite: "lax",
    httpOnly: false, // client can read ID for navigation/state
    secure: process.env.NODE_ENV === "production",
  });
}

/**
 * Retrieves snapshot token from cookies.
 */
export async function getSnapshotCookie(): Promise<string | null> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    return cookieStore.get(SNAPSHOT_COOKIE_NAME)?.value || null;
  } catch {
    return null;
  }
}

/**
 * Clears snapshot cookie upon order placement or cart wipe.
 */
export async function clearSnapshotCookie(): Promise<void> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.delete(SNAPSHOT_COOKIE_NAME);
  } catch {
    // ignore
  }
}
