"use client";

import React, { useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import Image from "next/image";
import {
  ShoppingBag,
  Tag,
  Truck,
  RotateCcw,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  Info,
} from "lucide-react";
import { NormalizedPricingResponse, NormalizedPricingLine } from "@/actions/cart-pricing";
import { useLocale, useTranslations } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export interface SharedOrderSummaryProps {
  pricing: NormalizedPricingResponse;
  mode: "cart" | "checkout";
  isLoading?: boolean;
  appliedCoupon?: {
    code: string;
    savingsFormatted: string;
    discountAmount: number;
  } | null;
  onApplyCoupon?: (code: string) => Promise<void> | void;
  onRemoveCoupon?: () => Promise<void> | void;
  selectedShippingRateId?: string;
  onSelectShippingRate?: (rateId: string) => void;
  countrySelector?: React.ReactNode;
  ctaSlot?: React.ReactNode;
  showItemsList?: boolean;
  whatsappNumber?: string;
  paymentPlanType?: "FULL" | "MILESTONE_50_40_10";
}

export function formatMoney(amount: number, currency: string = "INR"): string {
  try {
    const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
    return new Intl.NumberFormat(currency.toUpperCase() === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

export default function OrderSummary({
  pricing,
  mode,
  isLoading = false,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  selectedShippingRateId,
  onSelectShippingRate,
  countrySelector,
  ctaSlot,
  showItemsList = true,
  whatsappNumber = "+971544829117",
  paymentPlanType = "FULL",
}: SharedOrderSummaryProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const t = useTranslations("checkout");
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [couponInputText, setCouponInputText] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const currency = pricing.currency || "INR";
  const lines = pricing.lines || [];
  const itemCount = lines.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInputText.trim() || !onApplyCoupon || isApplyingCoupon) return;
    setIsApplyingCoupon(true);
    try {
      await onApplyCoupon(couponInputText.trim().toUpperCase());
      setCouponInputText("");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const isDomestic = (pricing.dutiesNotice || "").includes("GST") || currency === "INR";

  return (
    <div
      className="w-full space-y-4"
      aria-live="polite"
      aria-busy={isLoading}
    >
      {/* Mobile Collapsible Header Bar (Checkout Mode) */}
      {mode === "checkout" && (
        <div className="lg:hidden border border-line bg-surface-raised py-3 px-4 rounded-lg">
          <button
            type="button"
            onClick={() => setIsMobileExpanded(!isMobileExpanded)}
            className="w-full flex items-center justify-between text-left focus:outline-none"
            aria-expanded={isMobileExpanded}
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-ink">
              <ShoppingBag className="w-4 h-4 text-accent-gold" />
              <span>
                {isMobileExpanded ? t("summary.hideSummary") || "Hide Summary" : t("summary.showSummary") || "Show Order Summary"}
              </span>
              <span className="text-xs text-ink-muted">
                ({itemCount} {itemCount === 1 ? "rug" : "rugs"})
              </span>
              {isMobileExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-ink-muted" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
              )}
            </div>
            <div className="text-right">
              <span className="text-sm font-semibold text-ink font-serif">
                {formatMoney(pricing.total, currency)}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Main Order Summary Card */}
      <div
        className={cn(
          "bg-surface-raised border border-line rounded-xl p-5 sm:p-6 space-y-5 shadow-xs transition-opacity duration-200",
          mode === "checkout" && !isMobileExpanded && "hidden lg:block",
          isLoading && "opacity-60 pointer-events-none"
        )}
      >
        {/* Title Header */}
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent-gold block mb-0.5">
              {isAr ? (mode === "cart" ? "حقيبة التسوق" : "ورشة نوتيك راجز") : (mode === "cart" ? "Shopping Bag" : "Knotiq Atelier")}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink tracking-tight flex items-center gap-2">
              <span>{isAr ? "ملخص الطلب" : "Order Summary"}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-surface border border-line text-ink-muted">
              {itemCount} {isAr ? "سجادة" : (itemCount === 1 ? "Rug" : "Rugs")}
            </span>
            {pricing.estimated && (
              <span className="text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded bg-surface border border-line text-ink-muted">
                {isAr ? "تقديري" : "Estimated"}
              </span>
            )}
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-surface border border-line text-ink-muted">
              {currency}
            </span>
          </div>
        </div>

        {/* Line Items List (Rendered in Checkout, or when showItemsList is true) */}
        {showItemsList && lines.length > 0 && (
          <div className="space-y-3.5 max-h-[320px] overflow-y-auto pr-1 divide-y divide-line/40">
            {lines.map((line) => (
              <div key={line.id} className="pt-3 first:pt-0 flex items-center gap-3">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden bg-surface border border-line shrink-0">
                  {line.image ? (
                    <Image
                      src={line.image}
                      alt={line.title}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-ink-muted">
                      Rug
                    </div>
                  )}
                  <span className="absolute -top-1 -right-1 bg-ink text-surface text-[10px] font-mono font-semibold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                    {line.quantity}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-medium text-ink truncate leading-snug">
                    {line.title}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-ink-muted">
                    {line.size && <span>{line.size}</span>}
                    {line.size && line.color && <span>•</span>}
                    {line.color && <span>{line.color}</span>}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 text-xs font-mono font-medium text-ink">
                    {(line.originalLineTotal ?? line.lineTotal) > (line.offerLineTotal ?? line.lineTotal) && (
                      <span className="text-[10px] text-ink-muted font-normal line-through decoration-ink-muted/70">
                        {formatMoney(line.originalLineTotal!, currency)}
                      </span>
                    )}
                    <span>{formatMoney(line.offerLineTotal ?? line.lineTotal, currency)}</span>
                    {line.quantity > 1 && (
                      <span className="text-[10px] text-ink-muted font-normal">
                        ({formatMoney(line.unitPrice, currency)} ea)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Country Estimator Slot (Cart Mode) */}
        {countrySelector && (
          <div className="pt-2 pb-1 border-t border-line/60">
            {countrySelector}
          </div>
        )}

        {/* Promo Code & Coupon Section */}
        {mode === "cart" ? (
          onApplyCoupon && (
            <div className="pt-3 border-t border-line/60">
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-status-success-bg border border-status-success/40 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-status-success" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-status-success">
                          {appliedCoupon.code}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider bg-status-success text-surface px-1.5 py-0.2 rounded font-semibold">
                          Applied
                        </span>
                      </div>
                      {appliedCoupon.savingsFormatted && (
                        <p className="text-[11px] text-status-success mt-0.5">
                          You save {appliedCoupon.savingsFormatted} on this order
                        </p>
                      )}
                    </div>
                  </div>

                  {onRemoveCoupon && (
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="p-1 rounded-full text-ink-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
                      aria-label="Remove coupon"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleApplyCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder={isAr ? "رمز الخصم" : "Promo code"}
                    value={couponInputText}
                    onChange={(e) => setCouponInputText(e.target.value.toUpperCase())}
                    disabled={isApplyingCoupon}
                    className="flex-1 px-3 py-1.5 text-xs font-mono uppercase bg-surface border border-line rounded-md text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent-navy transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!couponInputText.trim() || isApplyingCoupon}
                    className="px-3.5 py-1.5 bg-ink hover:bg-neutral-800 disabled:opacity-40 text-surface font-sans text-xs uppercase tracking-wider rounded-md transition-colors cursor-pointer"
                  >
                    {isApplyingCoupon ? "..." : (isAr ? "تطبيق" : "Apply")}
                  </button>
                </form>
              )}
            </div>
          )
        ) : (
          /* Checkout Mode: Read-Only Applied Coupon Chip or Link to Bag (R2) */
          appliedCoupon && (
            <div className="pt-3 border-t border-line/60">
              <div className="flex items-center justify-between p-2.5 bg-status-success-bg border border-status-success/40 rounded-lg">
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-status-success" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-xs text-status-success">
                        {appliedCoupon.code}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider bg-status-success text-surface px-1.5 py-0.2 rounded font-semibold">
                        {isAr ? "مطبق في الحقيبة" : "Applied in Bag"}
                      </span>
                    </div>
                    {appliedCoupon.savingsFormatted && (
                      <p className="text-[11px] text-status-success mt-0.5">
                        You save {appliedCoupon.savingsFormatted}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href="/cart"
                  className="text-[11px] font-sans font-medium text-ink-muted hover:text-ink hover:underline transition-colors"
                >
                  {isAr ? "تعديل في الحقيبة" : "Edit in bag"}
                </Link>
              </div>
            </div>
          )
        )}

        {/* Cost Breakdown */}
        <div className="space-y-2 pt-3 border-t border-line text-xs">
          {/* Subtotal */}
          <div className="flex justify-between text-ink">
            <span className="text-ink-muted">{isAr ? "المجموع الفرعي" : "Subtotal"}</span>
            <span className="font-mono font-medium">{formatMoney(pricing.subtotal, currency)}</span>
          </div>

          {/* Automatic Promotional Offers */}
          {pricing.autoOffers && pricing.autoOffers.length > 0 && (
            <div className="space-y-1">
              {pricing.autoOffers.map((offer) => (
                <div key={offer.id} className="flex justify-between text-accent-navy font-medium">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent-gold" />
                    <span>{offer.title}</span>
                  </span>
                  <span className="font-mono">-{formatMoney(offer.amount, currency)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Coupon Discount */}
          {pricing.discountTotal > 0 && (
            <div className="flex justify-between text-status-success font-medium">
              <span className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>{isAr ? `خصم القسيمة ${appliedCoupon?.code ? `(${appliedCoupon.code})` : ""}` : `Coupon Discount ${appliedCoupon?.code ? `(${appliedCoupon.code})` : ""}`}</span>
              </span>
              <span className="font-mono">-{formatMoney(pricing.discountTotal, currency)}</span>
            </div>
          )}

          {/* Shipping Row */}
          <div className="flex flex-col gap-1 pt-1 border-t border-line/40">
            <div className="flex justify-between text-ink">
              <span className="text-ink-muted flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-accent-gold" />
                <span>{isAr ? "الشحن الدولي" : "Shipping"}</span>
              </span>
              <span className="font-mono font-medium">
                {pricing.shipping.isFree || pricing.shipping.price === 0 ? (
                  <span className="text-status-success font-semibold uppercase text-[11px]">
                    {isAr ? "مجاني بالكامل" : "Complimentary"}
                  </span>
                ) : (
                  formatMoney(pricing.shipping.price, currency)
                )}
              </span>
            </div>

            {/* DAP Incoterm & Transit Insurance Transparency Advisory */}
            <div className="p-2.5 rounded bg-surface border border-line text-[11px] text-ink-muted leading-relaxed space-y-1">
              <p>{pricing.dutiesNotice}</p>
              <p className="text-[10px] text-ink-muted/80">
                {pricing.shipping.insuranceText}
              </p>
            </div>
          </div>

          {/* Taxes Row (when applicable) */}
          {pricing.taxLines && pricing.taxLines.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-line/40">
              {pricing.taxLines.map((tl, idx) => (
                <div key={idx} className="flex justify-between text-[11px] text-ink-muted">
                  <span>
                    {tl.name} {tl.rateFormatted ? `(${tl.rateFormatted})` : ""}{" "}
                    {tl.inclusive ? "(Included)" : ""}
                  </span>
                  <span className="font-mono">
                    {tl.inclusive ? "Included" : formatMoney(tl.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Total Row */}
          <div className="flex items-baseline justify-between pt-3 border-t border-line text-ink">
            <div>
              <span className="font-serif text-lg sm:text-xl font-medium">
                {pricing.estimated ? (isAr ? "الإجمالي التقديري" : "Estimated Total") : (isAr ? "الإجمالي النهائي" : "Total")}
              </span>
              <p className="text-[10px] text-ink-muted mt-0.5">
                {isDomestic ? (isAr ? "شامل ضريبة السلع والخدمات" : "Includes Indian GST") : (isAr ? "وفق شروط DAP الدولية" : "Exclusive of destination import duties/VAT (DAP terms)")}
              </p>
            </div>
            <div className="text-right">
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
                {formatMoney(pricing.total, currency)}
              </span>
            </div>
          </div>

          {/* Milestone 3-Stage Payment Breakdown */}
          {paymentPlanType === "MILESTONE_50_40_10" && (
            <div className="mt-3 p-3 rounded-lg bg-accent-gold/10 border border-accent-gold/30 text-ink space-y-1.5">
              <div className="flex items-center gap-1.5 font-medium text-xs text-accent-navy">
                <Sparkles className="w-3.5 h-3.5 text-accent-gold" />
                <span>3-Stage Milestone Payment Schedule</span>
              </div>
              <div className="flex justify-between text-[11px] pt-1">
                <span>Stage 1 (50% Deposit Due Today):</span>
                <span className="font-mono font-bold text-ink">
                  {formatMoney(Math.round(pricing.total * 0.5 * 100) / 100, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-ink-muted">
                <span>Stage 2 (40% Pre-Dispatch Inspection):</span>
                <span className="font-mono">
                  {formatMoney(Math.round(pricing.total * 0.4 * 100) / 100, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-ink-muted">
                <span>Stage 3 (10% Post-Delivery Acceptance):</span>
                <span className="font-mono">
                  {formatMoney(Math.round(pricing.total * 0.1 * 100) / 100, currency)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* CTA Slot */}
        {ctaSlot && <div className="pt-2">{ctaSlot}</div>}
      </div>

      {/* Trust & Guarantee Strip */}
      <div className="bg-surface-raised border border-line rounded-lg p-4 space-y-2.5 text-xs text-ink-muted shadow-2xs">
        <div className="flex items-center gap-2.5">
          <RotateCcw className="w-4 h-4 text-accent-gold shrink-0" />
          <span>14-day standard return window on eligible handcrafted rugs</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0" />
          <span>Master artisan certified origin — Bhadohi, India</span>
        </div>
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-4 h-4 text-whatsapp shrink-0" />
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
              "Hello Knotiq Rugs concierge, I am reviewing my shopping bag and have a query."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink hover:text-accent-navy hover:underline"
          >
            Direct WhatsApp Concierge (+971 544829117)
          </a>
        </div>
      </div>
    </div>
  );
}
