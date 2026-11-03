"use client";

import React from "react";
import {
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Truck,
  CreditCard,
  Building2,
  Banknote,
  ArrowLeft,
  Loader2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AddressFormData } from "@/components/checkout/steps/InformationStep";
import { PaymentMethodType } from "@/components/checkout/steps/PaymentStep";
import { AvailableShippingRateOption } from "@/actions/checkout";
import { formatMoney } from "@/components/checkout/summary/CheckoutSummary";
import { useTranslations } from "@/lib/i18n/context";

interface ReviewStepProps {
  customerEmail: string;
  shippingAddress: AddressFormData;
  billingAddress: AddressFormData;
  isBillingSameAsShipping: boolean;
  selectedRate: AvailableShippingRateOption | undefined;
  paymentMethod: PaymentMethodType;
  paymentPlanType: "FULL" | "MILESTONE_50_40_10";
  currency: string;
  total: number;
  agreedToTerms: boolean;
  setAgreedToTerms: (agreed: boolean) => void;
  onBack: () => void;
  onPlaceOrder: () => void;
  isProcessing: boolean;
}

export default function ReviewStep({
  customerEmail,
  shippingAddress,
  billingAddress,
  isBillingSameAsShipping,
  selectedRate,
  paymentMethod,
  paymentPlanType,
  currency,
  total,
  agreedToTerms,
  setAgreedToTerms,
  onBack,
  onPlaceOrder,
  isProcessing,
}: ReviewStepProps) {
  const t = useTranslations("checkout");

  // Decision 9: High-value review notice threshold (>= $5,000 USD or ₹4,00,000 INR)
  const isHighValue =
    (currency.toUpperCase() === "INR" && total >= 400000) ||
    (currency.toUpperCase() !== "INR" && total >= 5000);

  const getPaymentMethodDisplay = () => {
    switch (paymentMethod) {
      case "stripe":
        return {
          title: "Credit / Debit Card & Digital Wallets (Stripe)",
          icon: <CreditCard className="w-4 h-4 text-accent-gold" />,
          note: "Statement descriptor: KNOTIQ RUGS",
        };
      case "razorpay":
        return {
          title: "UPI, Netbanking & Domestic Cards (Razorpay)",
          icon: <CreditCard className="w-4 h-4 text-accent-gold" />,
          note: "Instant domestic settlement via UPI or cards",
        };
      case "wire":
        return {
          title: "Direct Bank Wire Transfer (T/T Proforma)",
          icon: <Building2 className="w-4 h-4 text-accent-gold" />,
          note: "Beneficiary: Knotiq Rugs • Proforma invoice issued",
        };
      case "cod":
        return {
          title: "Cash on Delivery (Domestic India)",
          icon: <Banknote className="w-4 h-4 text-accent-gold" />,
          note: "Pay cash upon physical arrival (phone confirmation required)",
        };
      default:
        return {
          title: "Payment",
          icon: <CreditCard className="w-4 h-4 text-accent-gold" />,
          note: "",
        };
    }
  };

  const paymentDisplay = getPaymentMethodDisplay();

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-line">
        <h2 className="text-base font-serif font-medium text-ink flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-accent-gold" />
          <span>{t("review.title")}</span>
        </h2>
        <p className="text-xs text-ink-muted mt-0.5">
          Please review your delivery destination, method, and payment arrangement before confirming.
        </p>
      </div>

      {/* Review Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Destination Card */}
        <div className="p-4 rounded-xl border border-line bg-surface-raised space-y-2 text-xs">
          <div className="flex items-center gap-2 font-medium text-ink">
            <MapPin className="w-3.5 h-3.5 text-accent-gold" />
            <span>Delivery Destination</span>
          </div>
          <div className="text-ink leading-relaxed font-sans">
            <div className="font-semibold">
              {shippingAddress.firstName} {shippingAddress.lastName}
            </div>
            {shippingAddress.company && (
              <div className="text-ink-muted">{shippingAddress.company}</div>
            )}
            {shippingAddress.taxId && (
              <div className="text-[11px] font-mono text-ink-muted">
                Tax ID: {shippingAddress.taxId}
              </div>
            )}
            <div className="text-ink-muted">{shippingAddress.street}</div>
            <div className="text-ink-muted">
              {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
            </div>
            <div className="text-ink-muted font-medium">{shippingAddress.country}</div>
            <div className="text-ink-subtle pt-1">
              Tel: {shippingAddress.phone} • Email: {customerEmail}
            </div>
            {shippingAddress.deliveryInstructions && (
              <div className="mt-1.5 p-2 bg-surface rounded border border-line/60 text-[11px] text-ink-muted italic">
                Note: {shippingAddress.deliveryInstructions}
              </div>
            )}
          </div>
        </div>

        {/* Delivery Method & Payment Card */}
        <div className="p-4 rounded-xl border border-line bg-surface-raised space-y-4 text-xs">
          {/* Delivery Method */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-medium text-ink">
              <Truck className="w-3.5 h-3.5 text-accent-gold" />
              <span>Delivery Method</span>
            </div>
            <div className="text-ink leading-snug">
              <div className="font-semibold">{selectedRate?.name || "Standard Courier"}</div>
              <div className="text-ink-muted text-[11px]">
                {selectedRate?.isFree || selectedRate?.price === 0
                  ? "Complimentary"
                  : formatMoney(selectedRate?.price || 0, currency)}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-1 pt-3 border-t border-line/60">
            <div className="flex items-center gap-2 font-medium text-ink">
              {paymentDisplay.icon}
              <span>Payment Arrangement</span>
            </div>
            <div className="text-ink leading-snug">
              <div className="font-semibold">{paymentDisplay.title}</div>
              <div className="text-[11px] text-ink-muted">{paymentDisplay.note}</div>
              {paymentPlanType === "MILESTONE_50_40_10" && (
                <div className="mt-1 text-[11px] text-accent-navy font-medium">
                  Plan: 3-Stage Milestone (50% Deposit Due Now)
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* High-Value Commission Advisory (Decision 9) */}
      {isHighValue && (
        <div className="p-4 rounded-xl border border-accent-gold/40 bg-accent-gold/5 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-medium text-accent-navy">
            <Sparkles className="w-4 h-4 text-accent-gold" />
            <span className="font-serif">High-Value Atelier Commission</span>
          </div>
          <p className="text-[11px] text-ink-muted leading-relaxed">
            Your order qualifies for personal atelier director oversight. Prior to dispatch, our senior master weavers conduct a comprehensive 6-point inspection, timber-reinforced protective packaging, and coordinated white-glove international air transport.
          </p>
        </div>
      )}

      {/* Terms and 14-Day Return Policy Agreement Checkbox */}
      <div className="p-4 rounded-xl border border-line bg-surface flex items-start gap-3">
        <Checkbox
          id="terms-agreement"
          checked={agreedToTerms}
          onCheckedChange={(checked) => setAgreedToTerms(Boolean(checked))}
          className="mt-0.5 border-line data-[state=checked]:bg-accent-navy data-[state=checked]:border-accent-navy"
        />
        <label
          htmlFor="terms-agreement"
          className="text-xs text-ink-muted leading-relaxed cursor-pointer"
        >
          {t("review.termsAgree")}
        </label>
      </div>

      {/* Navigation & Submit CTA */}
      <div className="pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isProcessing}
          className="text-xs text-ink-muted hover:text-ink font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Payment</span>
        </button>

        <Button
          type="button"
          onClick={onPlaceOrder}
          disabled={!agreedToTerms || isProcessing}
          className="bg-ink hover:bg-ink/90 text-surface px-9 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all shadow-md h-12 flex items-center gap-2 disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-accent-gold" />
              <span>{t("review.processing")}</span>
            </>
          ) : (
            <span>
              {paymentMethod === "cod" || paymentMethod === "wire"
                ? t("review.placeOrder")
                : t("review.payNow")}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

