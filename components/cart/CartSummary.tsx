"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Truck,
  Sparkles,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/currency/fx";
import { SafePrice } from "@/components/ui/SafePrice";
import { CouponInput } from "@/components/checkout/CouponInput";
import { useTranslations } from "@/lib/i18n/context";
import { useCurrencyStore } from "@/store/currency-store";

export interface CartSummaryProps {
  items: Array<{
    id: string;
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  initialCoupon?: string | null;
  appliedCoupon: {
    code: string;
    couponId: string;
    type: string;
    discountAmount: number;
    freeShipping: boolean;
    savingsFormatted: string;
  } | null;
  onApplyCoupon: (coupon: {
    code: string;
    couponId: string;
    type: string;
    discountAmount: number;
    freeShipping: boolean;
    savingsFormatted: string;
  }) => void;
  onRemoveCoupon: () => void;
  isLoggedIn: boolean;
  whatsappNumber?: string;
}

export default function CartSummary({
  items,
  subtotal,
  initialCoupon = null,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  isLoggedIn,
  whatsappNumber = "+971544829117",
}: CartSummaryProps) {
  const t = useTranslations("cart");
  const currency = useCurrencyStore((state) => state.currency);
  const rates = useCurrencyStore((state) => state.rates);

  const [showDapDetails, setShowDapDetails] = useState(false);

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const effectiveTotal = Math.max(0, subtotal - discountAmount);

  // Check if eligible for 3-stage milestone payment ($500 USD equivalent)
  // Base currency is INR. $500 USD in INR at ~84 INR/USD is ~42,000 INR
  const usdRate = rates["USD"] || 0.012; // 1 INR = ~0.012 USD
  const subtotalInUsd = subtotal * usdRate;
  const qualifiesForMilestone = subtotalInUsd >= 500 && items.length > 0;

  const checkoutParams = new URLSearchParams();
  if (appliedCoupon?.code) {
    checkoutParams.set("coupon", appliedCoupon.code);
  } else if (initialCoupon) {
    checkoutParams.set("coupon", initialCoupon);
  }
  if (currency) {
    checkoutParams.set("currency", currency);
  }
  const checkoutHref = `/checkout${checkoutParams.toString() ? `?${checkoutParams.toString()}` : ""}`;

  return (
    <div className="space-y-4">
      {/* Main Order Summary Card */}
      <div className="bg-surface border border-line rounded-lg p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink">
            {t("summary.title")}
          </h2>
          <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-sm bg-surface-raised border border-line text-ink-muted">
            {items.reduce((s, i) => s + i.quantity, 0)} {items.reduce((s, i) => s + i.quantity, 0) === 1 ? "Rug" : "Rugs"}
          </span>
        </div>

        {/* Coupon Code Input */}
        <div className="pt-1">
          <CouponInput
            lines={items.map((item) => ({
              id: item.id,
              productId: item.productId,
              title: item.name,
              quantity: item.quantity,
              unitPrice: item.price,
            }))}
            currency={currency}
            destinationCountry="IN"
            initialCode={initialCoupon}
            appliedCode={appliedCoupon?.code}
            appliedDiscountFormatted={appliedCoupon?.savingsFormatted}
            onApplyCoupon={(code, info) => {
              onApplyCoupon({
                code,
                couponId: info.couponId,
                type: info.type,
                discountAmount: info.discountAmount,
                freeShipping: info.freeShipping,
                savingsFormatted: info.savingsFormatted,
              });
            }}
            onRemoveCoupon={onRemoveCoupon}
          />
        </div>

        {/* Cost Breakdown */}
        <div className="space-y-2.5 pt-3 border-t border-line text-xs sm:text-sm">
          {/* Subtotal */}
          <div className="flex justify-between text-ink">
            <span className="text-ink-muted">{t("summary.subtotal")}</span>
            <span className="font-medium">
              <SafePrice amount={subtotal} />
            </span>
          </div>

          {/* Coupon Discount */}
          {discountAmount > 0 && appliedCoupon && (
            <div className="flex justify-between text-success font-medium">
              <span>
                {t("summary.couponDiscount")} ({appliedCoupon.code})
              </span>
              <span>
                -{appliedCoupon.savingsFormatted || formatMoney(discountAmount, currency)}
              </span>
            </div>
          )}

          {/* Shipping Row */}
          <div className="flex flex-col gap-1 text-ink">
            <div className="flex justify-between">
              <span className="text-ink-muted flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-accent-gold" />
                {t("summary.shipping")}
              </span>
              <span className="text-ink-muted text-xs">
                {t("summary.shippingNote")}
              </span>
            </div>

            {/* Incoterms DAP & Transit Insurance Transparency Notice */}
            <div className="mt-1 p-2.5 rounded-sm bg-surface-raised/80 border border-line text-[11px] text-ink-muted leading-relaxed space-y-1">
              <p>{t("summary.dapAdvisory")}</p>
              <p className="text-[10px] text-ink-muted/80 pt-0.5">
                {t("summary.insuranceNote")}
              </p>
            </div>
          </div>

          {/* Estimated Total */}
          <div className="flex items-baseline justify-between pt-3 border-t border-line text-ink">
            <div>
              <span className="font-serif text-lg sm:text-xl font-medium">
                {t("summary.total")}
              </span>
              <p className="text-[10px] text-ink-muted mt-0.5">
                {t("summary.currencyDisclaimer")}
              </p>
            </div>
            <div className="text-right">
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
                <SafePrice amount={effectiveTotal} />
              </span>
            </div>
          </div>
        </div>

        {/* Milestone 3-Stage Payment Plan Teaser Card */}
        {qualifiesForMilestone && (
          <div className="p-3.5 rounded-md bg-surface-raised border border-accent-gold/40 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 text-accent-gold font-medium uppercase tracking-wider text-[10px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("milestoneTeaser.badge")}</span>
            </div>
            <h4 className="font-serif text-sm font-medium text-ink">
              {t("milestoneTeaser.headline")}
            </h4>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              {t("milestoneTeaser.description")}
            </p>
          </div>
        )}

        {/* Proceed to Checkout CTA */}
        <Link
          href={checkoutHref}
          className="w-full py-3.5 px-6 bg-accent-navy hover:bg-accent-navy-hover text-surface-raised font-sans font-medium text-xs tracking-wider uppercase rounded-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99]"
        >
          <span>{t("checkout.proceed")}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>

        {/* Secure Checkout Guarantee */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          <span>{t("checkout.securePayment")}</span>
        </div>
      </div>

      {/* Trust & Policy Assurance Card */}
      <div className="bg-surface-raised border border-line rounded-lg p-4 space-y-2.5 text-xs text-ink-muted">
        <div className="flex items-center gap-2.5">
          <RotateCcw className="w-4 h-4 text-accent-gold shrink-0" />
          <span>{t("trust.returns")}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0" />
          <span>{t("trust.origin")}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-4 h-4 text-whatsapp shrink-0" />
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
              "Hello Knotiq Rugs concierge, I am reviewing my shopping bag and have a question regarding my order."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink hover:text-accent-navy hover:underline"
          >
            {t("trust.support")}
          </a>
        </div>
      </div>
    </div>
  );
}

