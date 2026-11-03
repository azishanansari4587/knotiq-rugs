"use client";

import React from "react";
import {
  CreditCard,
  Building2,
  Banknote,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MilestonePlanExplainerDialog } from "@/components/checkout/MilestonePlanExplainerDialog";
import { formatMoney } from "@/components/checkout/summary/CheckoutSummary";
import { useTranslations } from "@/lib/i18n/context";

export type PaymentMethodType = "stripe" | "razorpay" | "cod" | "wire";

interface PaymentStepProps {
  currency: string;
  destinationCountry: string;
  orderTotal: number;
  selectedPayment: PaymentMethodType;
  onSelectPayment: (method: PaymentMethodType) => void;
  enabledProviders: string[]; // e.g. ["stripe", "razorpay", "cod", "wire"]
  paymentPlanType: "FULL" | "MILESTONE_50_40_10";
  setPaymentPlanType: (type: "FULL" | "MILESTONE_50_40_10") => void;
  agreedToMilestoneTerms: boolean;
  setAgreedToMilestoneTerms: (agreed: boolean) => void;
  isGuest: boolean;
  onBack: () => void;
  onContinue: () => void;
  isLoading?: boolean;
}

export default function PaymentStep({
  currency,
  destinationCountry,
  orderTotal,
  selectedPayment,
  onSelectPayment,
  enabledProviders,
  paymentPlanType,
  setPaymentPlanType,
  agreedToMilestoneTerms,
  setAgreedToMilestoneTerms,
  isGuest,
  onBack,
  onContinue,
  isLoading = false,
}: PaymentStepProps) {
  const t = useTranslations("checkout");
  const [isExplainerOpen, setIsExplainerOpen] = React.useState(false);

  const isDomestic =
    destinationCountry.toUpperCase() === "IN" ||
    destinationCountry.toLowerCase().includes("india");
  const isINR = currency.toUpperCase() === "INR";

  // Decision 1 & 2: Routing Matrix
  // Non-INR orders strictly route to Stripe or Wire.
  // Domestic INR orders route to Razorpay, Wire, or COD (<= 25k).
  const isStripeAvailable =
    enabledProviders.includes("stripe") && (!isINR || !isDomestic);
  const isRazorpayAvailable =
    enabledProviders.includes("razorpay") && isINR;
  const isWireAvailable = enabledProviders.includes("wire");

  // COD is valid only for domestic India, INR currency, and orders <= 25,000 INR
  const isCodEligibleDomestic = isDomestic && isINR;
  const isCodBelowCap = orderTotal <= 25000;
  const isCodAvailable =
    enabledProviders.includes("cod") && isCodEligibleDomestic;

  // Milestone Plan Eligibility: >= $500 USD or equivalent in INR (₹40,000)
  const milestoneThreshold = isINR ? 40000 : 500;
  const isMilestoneEligible = orderTotal >= milestoneThreshold && !isGuest;

  // Auto-correct selected payment method if routing invalidates it
  React.useEffect(() => {
    if (!isINR && selectedPayment === "razorpay") {
      onSelectPayment("stripe");
    } else if (isINR && isDomestic && selectedPayment === "stripe" && isRazorpayAvailable) {
      onSelectPayment("razorpay");
    } else if (selectedPayment === "cod" && (!isCodEligibleDomestic || !isCodBelowCap)) {
      onSelectPayment(isINR ? "razorpay" : "stripe");
    }
  }, [currency, destinationCountry, orderTotal, isINR, isDomestic, selectedPayment, isRazorpayAvailable, isCodEligibleDomestic, isCodBelowCap, onSelectPayment]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div>
          <h2 className="text-base font-serif font-medium text-ink flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-accent-gold" />
            <span>{t("payment.title")}</span>
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            {t("payment.subtitle")}
          </p>
        </div>
      </div>

      {/* 3-Stage Milestone Payment Toggle */}
      {isMilestoneEligible && (
        <div className="p-4 rounded-xl border border-accent-gold/40 bg-accent-gold/5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
              <div>
                <span className="font-serif font-medium text-ink text-sm block">
                  {t("payment.milestone.title")}
                </span>
                <p className="text-xs text-ink-muted leading-relaxed mt-0.5">
                  {t("payment.milestone.description")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsExplainerOpen(true)}
              className="text-xs text-accent-navy hover:underline shrink-0 font-medium flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
              <input
                type="radio"
                name="payment_plan"
                checked={paymentPlanType === "FULL"}
                onChange={() => setPaymentPlanType("FULL")}
                className="text-accent-navy focus:ring-accent-navy"
              />
              <span className="font-medium">Pay in Full (100%)</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
              <input
                type="radio"
                name="payment_plan"
                checked={paymentPlanType === "MILESTONE_50_40_10"}
                onChange={() => setPaymentPlanType("MILESTONE_50_40_10")}
                className="text-accent-navy focus:ring-accent-navy"
              />
              <span className="font-medium text-accent-navy">
                3-Stage Milestone Plan (50% Deposit Today)
              </span>
            </label>
          </div>

          {paymentPlanType === "MILESTONE_50_40_10" && (
            <div className="pt-2 border-t border-accent-gold/20 flex items-start gap-2">
              <Checkbox
                id="milestone-consent"
                checked={agreedToMilestoneTerms}
                onCheckedChange={(checked) => setAgreedToMilestoneTerms(Boolean(checked))}
                className="mt-0.5 border-line data-[state=checked]:bg-accent-navy"
              />
              <label
                htmlFor="milestone-consent"
                className="text-[11px] text-ink-muted leading-relaxed cursor-pointer"
              >
                I authorize Knotiq Rugs to schedule the remaining 40% milestone prior to atelier crating dispatch and 10% upon physical delivery.
              </label>
            </div>
          )}
        </div>
      )}

      {/* Payment Provider Selection Options */}
      <div className="space-y-3">
        {/* Stripe (International Card / Apple Pay / Google Pay) */}
        {isStripeAvailable && (
          <div
            onClick={() => onSelectPayment("stripe")}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              selectedPayment === "stripe"
                ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30"
                : "border-line bg-surface hover:bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                value="stripe"
                checked={selectedPayment === "stripe"}
                onChange={() => onSelectPayment("stripe")}
                className="mt-1 text-accent-navy focus:ring-accent-navy"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink text-sm">
                    {t("payment.stripe.title")}
                  </span>
                  <span className="text-[10px] font-mono text-ink-muted bg-surface px-1.5 py-0.5 rounded border border-line">
                    Visa • Mastercard • Amex • Apple Pay
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {t("payment.stripe.description")}
                </p>
              </div>
            </div>
            <CreditCard className="w-5 h-5 text-accent-gold shrink-0 mt-0.5" />
          </div>
        )}

        {/* Razorpay (UPI, Netbanking, Domestic Cards for India INR) */}
        {isRazorpayAvailable && (
          <div
            onClick={() => onSelectPayment("razorpay")}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              selectedPayment === "razorpay"
                ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30"
                : "border-line bg-surface hover:bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                value="razorpay"
                checked={selectedPayment === "razorpay"}
                onChange={() => onSelectPayment("razorpay")}
                className="mt-1 text-accent-navy focus:ring-accent-navy"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink text-sm">
                    {t("payment.razorpay.title")}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-semibold">
                    UPI Instant
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {t("payment.razorpay.description")}
                </p>
              </div>
            </div>
            <div className="text-xs font-mono font-bold text-accent-navy shrink-0 pt-1">
              UPI / Netbanking
            </div>
          </div>
        )}

        {/* Direct Bank Wire Transfer (T/T) */}
        {isWireAvailable && (
          <div
            onClick={() => onSelectPayment("wire")}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              selectedPayment === "wire"
                ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30"
                : "border-line bg-surface hover:bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                value="wire"
                checked={selectedPayment === "wire"}
                onChange={() => onSelectPayment("wire")}
                className="mt-1 text-accent-navy focus:ring-accent-navy"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink text-sm">
                    {t("payment.wire.title")}
                  </span>
                  <span className="text-[10px] text-accent-navy bg-accent-navy/10 px-1.5 py-0.5 rounded font-medium">
                    Proforma Invoice
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {t("payment.wire.description")}
                </p>
                <p className="text-[11px] text-ink-subtle pt-0.5 font-medium">
                  Beneficiary Legal Name: <strong className="text-ink">Knotiq Rugs</strong>
                </p>
              </div>
            </div>
            <Building2 className="w-5 h-5 text-accent-gold shrink-0 mt-0.5" />
          </div>
        )}

        {/* Cash on Delivery (Domestic India <= ₹25,000 INR) */}
        {isCodAvailable && (
          <div
            onClick={() => {
              if (isCodBelowCap) onSelectPayment("cod");
            }}
            className={`p-4 rounded-xl border transition-all ${
              !isCodBelowCap
                ? "opacity-60 bg-surface border-line cursor-not-allowed"
                : selectedPayment === "cod"
                ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30 cursor-pointer"
                : "border-line bg-surface hover:bg-white cursor-pointer"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  disabled={!isCodBelowCap}
                  checked={selectedPayment === "cod"}
                  onChange={() => {
                    if (isCodBelowCap) onSelectPayment("cod");
                  }}
                  className="mt-1 text-accent-navy focus:ring-accent-navy"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink text-sm">
                      {t("payment.cod.title")}
                    </span>
                    <span className="text-[10px] text-ink-muted bg-surface px-1.5 py-0.5 rounded border border-line">
                      Max ₹25,000
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {t("payment.cod.description")}
                  </p>
                  {!isCodBelowCap && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-700 font-medium pt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{t("payment.cod.capNotice")}</span>
                    </div>
                  )}
                </div>
              </div>
              <Banknote className="w-5 h-5 text-accent-gold shrink-0 mt-0.5" />
            </div>
          </div>
        )}
      </div>

      {/* Statement Descriptor Notice (Decision 8) */}
      <div className="p-3.5 rounded-lg bg-surface-raised border border-line text-xs text-ink-muted flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          All credit card and bank statements will reflect charges under the verified merchant descriptor:{" "}
          <strong className="text-ink font-mono font-semibold">KNOTIQ RUGS</strong>.
        </p>
      </div>

      {/* Step Navigation Controls */}
      <div className="pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-ink-muted hover:text-ink font-medium flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Delivery</span>
        </button>

        <Button
          type="button"
          onClick={onContinue}
          disabled={
            isLoading ||
            (paymentPlanType === "MILESTONE_50_40_10" && !agreedToMilestoneTerms)
          }
          className="bg-ink hover:bg-ink/90 text-surface px-8 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all shadow-sm h-11"
        >
          {isLoading ? "Preparing..." : "Review Order"}
        </Button>
      </div>

      <MilestonePlanExplainerDialog
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
      />
    </div>
  );
}

