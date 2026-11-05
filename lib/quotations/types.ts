/**
 * Knotiq Rugs — Commercial Quotation System Types
 *
 * Single source of truth for Quotations, Proforma Invoices, Revisions,
 * and Commercial Terms across Admin, Public Buyer Portal, and PDF Engines.
 */

export type BuyerType =
  | "RETAIL"
  | "INTERIOR_DESIGNER"
  | "WHOLESALE"
  | "HOSPITALITY"
  | "OTHER";

export type QuoteStatus =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "REVISION_REQUESTED"
  | "ACCEPTED"
  | "DECLINED"
  | "EXPIRED"
  | "CANCELLED";

export type TaxMode =
  | "NONE"
  | "EXPORT_ZERO_RATED"
  | "GST_DOMESTIC"
  | "VAT_DESTINATION";

export type DiscountType = "PERCENT" | "FIXED";

export interface AddressSnapshot {
  name?: string;
  company?: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
}

export interface PaymentMilestone {
  stage: string; // e.g. "Advance Deposit", "Strike-Off Approval", "Before Dispatch"
  percent: number; // e.g. 50
  amount: number;
  dueWhen: string; // e.g. "On Acceptance", "Within 10 days"
  isPaid?: boolean;
}

export interface BankDetailsSnapshot {
  beneficiaryName: string;
  bankName: string;
  accountNumber: string;
  swiftBic: string;
  iban?: string;
  branchAddress: string;
  wireInstructions?: string;
}

export interface QuoteItemInput {
  id?: string;
  productId?: string | null;
  productName: string;
  sku?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  collection?: string | null;
  craft?: string | null;
  quality?: string | null;
  pileHeight?: string | null;
  material?: string | null;
  origin?: string | null;
  hsCode?: string | null;
  size: string;
  shape?: string | null;
  color?: string | null;
  isCustom?: boolean;
  customSpecs?: Record<string, unknown> | null;
  unitAreaRate?: number | null;
  areaUnit?: "SQ_FT" | "SQ_M" | string | null;
  areaValue?: number | null;
  approxWeight?: string | null;
  quantity: number;
  unitPrice: number; // In quote currency
  unitPriceBaseINR?: number | null;
  lineDiscount?: number;
  leadTimeDays?: number | null;
  leadTimeWeeks?: string | null;
  notes?: string | null;
  sortOrder?: number;
}

export interface QuoteCalculationBreakdown {
  currency: string;
  subtotal: number;
  discountType?: DiscountType | null;
  discountValue?: number | null;
  discountAmount: number;
  packingCharge: number;
  shippingAmount: number;
  insuranceAmount: number;
  taxMode: TaxMode;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  grandTotalBaseINR: number;
  totalInWords: string;
  fxRateToINR: number;
  items: Array<
    QuoteItemInput & {
      lineTotal: number;
    }
  >;
}

export interface QuoteFormData {
  id?: string;
  quoteNumber?: string;
  buyerType: BuyerType;
  buyerName: string;
  buyerCompany?: string;
  buyerEmail: string;
  buyerPhone?: string;
  buyerCountry: string;
  buyerTaxId?: string;
  billingAddress?: AddressSnapshot;
  shippingAddress?: AddressSnapshot;
  projectName?: string;
  reference?: string;
  sourceType?: string;
  sourceId?: string;

  currency: string;
  fxRateToINR: number;
  items: QuoteItemInput[];

  discountType?: DiscountType | null;
  discountValue?: number;
  packingCharge?: number;
  shippingAmount?: number;
  insuranceAmount?: number;
  taxMode?: TaxMode;
  taxRate?: number;

  incoterm?: string;
  deliveryPort?: string;
  leadTimeDays?: number;
  leadTimeWeeks?: string;
  depositPercent?: number;
  paymentTerms?: string;
  paymentMilestones?: PaymentMilestone[];
  validUntil: string; // ISO date string
  issueDate?: string;

  bankDetailsSnapshot?: BankDetailsSnapshot;
  termsSnapshot?: string;
  coverNote?: string;
  internalNotes?: string;
  attachments?: Array<{ name: string; url: string; size?: number }>;
}

export interface QuoteActivityItem {
  id: string;
  quoteId: string;
  action: string;
  actorType: "ADMIN" | "BUYER" | "SYSTEM";
  actorId?: string | null;
  details?: Record<string, unknown> | null;
  ipHash?: string | null;
  createdAt: Date | string;
}

export interface PublicQuoteView {
  publicToken: string;
  quoteNumber: string;
  version: number;
  status: QuoteStatus;
  issueDate: string;
  validUntil: string;
  isExpired: boolean;
  buyerName: string;
  buyerCompany?: string | null;
  buyerCountry: string;
  projectName?: string | null;
  reference?: string | null;
  currency: string;
  subtotalAmount: number;
  discountAmount: number;
  packingCharge: number;
  shippingAmount: number;
  insuranceAmount: number;
  taxMode: TaxMode;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  totalInWords: string;
  incoterm: string;
  incotermDescription: string;
  deliveryPort?: string | null;
  leadTimeWeeks?: string | null;
  leadTimeDays?: number | null;
  depositPercent?: number | null;
  paymentTerms?: string | null;
  paymentMilestones?: PaymentMilestone[] | null;
  bankDetailsSnapshot?: BankDetailsSnapshot | null;
  termsSnapshot?: string | null;
  coverNote?: string | null;
  attachments?: Array<{ name: string; url: string }> | null;
  pdfUrl?: string | null;
  shippingAddress?: AddressSnapshot | null;
  items: Array<{
    id: string;
    productName: string;
    imageUrl?: string | null;
    description?: string | null;
    craft?: string | null;
    quality?: string | null;
    pileHeight?: string | null;
    material?: string | null;
    origin?: string | null;
    size: string;
    color?: string | null;
    isCustom: boolean;
    customSpecs?: Record<string, any> | null;
    unitAreaRate?: number | null;
    areaUnit?: string | null;
    areaValue?: number | null;
    approxWeight?: string | null;
    quantity: number;
    unitPrice: number;
    lineDiscount: number;
    lineTotal: number;
    leadTimeWeeks?: string | null;
    notes?: string | null;
  }>;
}

