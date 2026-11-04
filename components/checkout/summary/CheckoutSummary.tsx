"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, ShoppingBag, Tag, Sparkles } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";
import { CouponInput } from "@/components/checkout/CouponInput";
import TrustAssuranceBlock from "@/components/checkout/summary/TrustAssuranceBlock";
import { PricingEngineLineItem } from "@/lib/checkout/pricing-engine";

export interface CheckoutSummaryItem {
  id: string;
  productId: string;
  variantId?: string | null;
  unitPriceBase?: number;
  productName: string;
  image: string;
  size: string | null;
  color: string | null;
  quantity: number;
  price: number;
}

export interface CheckoutTaxLine {
  name: string;
  rateFormatted: string;
  amountFormatted: string;
  inclusive: boolean;
  note?: string;
}

interface CheckoutSummaryProps {
  items: CheckoutSummaryItem[];
  currency: string;
  fxRate?: number;
  subtotal: number;
  shippingPrice: number;
  isShippingFree?: boolean;
  discountAmount?: number;
  total: number;
  taxLines?: CheckoutTaxLine[];
  dutiesNotice?: string;
  appliedCoupon?: {
    code: string;
    couponId: string;
    type: string;
    discountAmount: number;
    freeShipping: boolean;
    savingsFormatted: string;
  } | null;
  onApplyCoupon: (
    code: string,
    discountInfo: {
      code: string;
      couponId: string;
      type: string;
      discountAmount: number;
      freeShipping: boolean;
      savingsFormatted: string;
    }
  ) => void;
  onRemoveCoupon: () => void;
  destinationCountry?: string;
  paymentPlanType?: "FULL" | "MILESTONE_50_40_10";
  whatsappNumber?: string;
}

export function formatMoney(amount: number, currency: string): string {
  try {
    const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

export default function CheckoutSummary({
  items,
  currency,
  fxRate = 1,
  subtotal,
  shippingPrice,
  isShippingFree = false,
  discountAmount = 0,
  total,
  taxLines = [],
  dutiesNotice,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  destinationCountry = "IN",
  paymentPlanType = "FULL",
  whatsappNumber,
}: CheckoutSummaryProps) {
  const t = useTranslations("checkout");
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const pricingLines: PricingEngineLineItem[] = items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.price,
    title: item.productName,
  }));

  const isDomestic = destinationCountry === "IN" || destinationCountry === "India";
  const isMilestone = paymentPlanType === "MILESTONE_50_40_10";
  const stage1Amount = isMilestone ? Math.round(total * 0.5 * 100) / 100 : total;

  return (
    <div className="w-full">
      {/* Mobile Collapsible Header Bar */}
      <div className="lg:hidden border-b border-line bg-surface-raised py-3 px-4 mb-6 rounded-lg">
        <button
          type="button"
          onClick={() => setIsMobileExpanded(!isMobileExpanded)}
          className="w-full flex items-center justify-between text-left focus:outline-none"
          aria-expanded={isMobileExpanded}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <ShoppingBag className="w-4 h-4 text-accent-gold" />
            <span>
              {isMobileExpanded ? t("summary.hideSummary") : t("summary.showSummary")}
            </span>
            <span className="text-xs text-ink-muted">
              ({items.reduce((acc, it) => acc + it.quantity, 0)} {items.length === 1 ? "rug" : "rugs"})
            </span>
            {isMobileExpanded ? (
              <ChevronUp className="w-4 h-4 text-ink-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-ink-muted" />
            )}
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-ink font-serif">
              {formatMoney(total, currency)}
            </span>
          </div>
        </button>
      </div>

      {/* Main Order Summary Card */}
      <div
        className={`${
          isMobileExpanded ? "block" : "hidden"
        } lg:block bg-surface-raised border border-line rounded-xl p-5 sm:p-6 space-y-6 shadow-sm`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <h2 className="font-serif text-lg font-medium text-ink tracking-tight flex items-center gap-2">
            <span>{t("summary.title")}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-line font-mono text-ink-muted">
              {items.length} {items.length === 1 ? "piece" : "pieces"}
            </span>
          </h2>
          <span className="text-xs font-mono font-medium text-ink-muted uppercase">
            {currency}
          </span>
        </div>

        {/* Line Items List */}
        <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1 divide-y divide-line/40">
          {items.map((item) => {
            const itemUnitPrice =
              currency.toUpperCase() !== "INR" && fxRate && fxRate > 0
                ? item.price * fxRate
                : item.price;

            return (
              <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3.5">
                <div className="relative w-16 h-16 rounded-md overflow-hidden bg-surface border border-line/80 shrink-0">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-ink-muted">
                      Atelier
                    </div>
                  )}
                  <span className="absolute -top-1 -right-1 bg-ink text-surface text-[10px] font-mono font-semibold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                    {item.quantity}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-medium text-ink truncate leading-snug">
                    {item.productName}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-ink-muted">
                    {item.size && <span>{item.size}</span>}
                    {item.size && item.color && <span>•</span>}
                    {item.color && <span>{item.color}</span>}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 text-xs font-mono font-medium text-ink">
                    <span>{formatMoney(itemUnitPrice * item.quantity, currency)}</span>
                    {item.quantity > 1 && (
                      <span className="text-[10px] text-ink-muted font-normal">
                        ({formatMoney(itemUnitPrice, currency)} ea)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Promo Code & Coupon Section */}
        <div className="pt-4 border-t border-line">
          <CouponInput
            lines={pricingLines}
            currency={currency}
            destinationCountry={destinationCountry}
            onApplyCoupon={onApplyCoupon}
            onRemoveCoupon={onRemoveCoupon}
            appliedCode={appliedCoupon?.code}
            appliedDiscountFormatted={appliedCoupon?.savingsFormatted}
          />
        </div>

        {/* Totals Breakdown */}
        <div className="pt-4 border-t border-line space-y-2.5 text-xs text-ink-muted">
          {/* Subtotal */}
          <div className="flex justify-between items-center">
            <span>{t("summary.subtotal")}</span>
            <span className="font-mono text-ink">{formatMoney(subtotal, currency)}</span>
          </div>

          {/* Discount */}
          {discountAmount > 0 && (
            <div className="flex justify-between items-center text-accent-navy">
              <span className="flex items-center gap-1.5 font-medium">
                <Tag className="w-3.5 h-3.5" />
                <span>{t("summary.discount")}</span>
                {appliedCoupon?.code && (
                  <span className="font-mono text-[10px] bg-accent-navy/10 px-1.5 py-0.5 rounded">
                    {appliedCoupon.code}
                  </span>
                )}
              </span>
              <span className="font-mono font-semibold">
                -{formatMoney(discountAmount, currency)}
              </span>
            </div>
          )}

          {/* Shipping */}
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span>{t("summary.shipping")}</span>
              <span className="text-[10px] text-ink-subtle">
                {isDomestic
                  ? "Standard Domestic Express (BlueDart / DTDC)"
                  : "DAP Courier (DHL / FedEx Express)"}
              </span>
            </div>
            <span className="font-mono font-medium">
              {isShippingFree || shippingPrice === 0 ? (
                <span className="text-emerald-700 font-semibold uppercase text-[11px]">
                  {t("summary.free")}
                </span>
              ) : (
                <span className="text-ink">{formatMoney(shippingPrice, currency)}</span>
              )}
            </span>
          </div>

          {/* Tax Breakdown */}
          {taxLines.length > 0 ? (
            taxLines.map((tl, idx) => (
              <div key={idx} className="flex justify-between items-center text-[11px]">
                <div className="flex flex-col">
                  <span>{tl.name}</span>
                  {tl.note && (
                    <span className="text-[10px] text-ink-subtle">{tl.note}</span>
                  )}
                </div>
                <span className="font-mono text-ink">
                  {tl.inclusive ? (
                    <span className="text-[10px] text-ink-muted italic">
                      Included ({tl.amountFormatted})
                    </span>
                  ) : (
                    tl.amountFormatted
                  )}
                </span>
              </div>
            ))
          ) : (
            <div className="flex justify-between items-center text-[11px] text-ink-subtle">
              <span>{t("summary.tax")}</span>
              <span>
                {isDomestic
                  ? t("summary.taxDomestic")
                  : t("summary.taxExport")}
              </span>
            </div>
          )}

          {/* Duties Notice (DAP for international) */}
          {dutiesNotice && !isDomestic && (
            <div className="pt-2 text-[11px] leading-relaxed text-ink-subtle bg-surface p-2.5 rounded border border-line/60">
              <span className="font-medium text-ink block mb-0.5">Customs Notice (DAP):</span>
              {dutiesNotice}
            </div>
          )}

          {/* Final Total */}
          <div className="pt-3 border-t border-line flex justify-between items-baseline">
            <div>
              <span className="font-serif text-sm font-semibold text-ink">
                {t("summary.total")}
              </span>
              <span className="block text-[10px] text-ink-muted mt-0.5">
                {isDomestic ? "All domestic taxes included" : "Duties & destination VAT unpaid (DAP)"}
              </span>
            </div>
            <div className="text-right">
              <span className="font-serif text-lg font-bold text-ink font-mono">
                {formatMoney(total, currency)}
              </span>
            </div>
          </div>

          {/* Milestone Plan Breakdown if active */}
          {isMilestone && (
            <div className="mt-3 p-3 rounded-lg bg-accent-gold/10 border border-accent-gold/30 text-ink space-y-1.5">
              <div className="flex items-center gap-1.5 font-medium text-xs text-accent-navy">
                <Sparkles className="w-3.5 h-3.5 text-accent-gold" />
                <span>3-Stage Milestone Payment Schedule</span>
              </div>
              <div className="flex justify-between text-[11px] pt-1">
                <span>Stage 1 (50% Deposit Due Today):</span>
                <span className="font-mono font-bold text-ink">
                  {formatMoney(stage1Amount, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-ink-muted">
                <span>Stage 2 (40% Pre-Dispatch):</span>
                <span className="font-mono">
                  {formatMoney(Math.round(total * 0.4 * 100) / 100, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-ink-muted">
                <span>Stage 3 (10% Post-Delivery):</span>
                <span className="font-mono">
                  {formatMoney(Math.round(total * 0.1 * 100) / 100, currency)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Anti-Hallucination Verified Trust Block */}
        <div className="pt-2">
          <TrustAssuranceBlock whatsappNumber={whatsappNumber} />
        </div>
      </div>
    </div>
  );
}

