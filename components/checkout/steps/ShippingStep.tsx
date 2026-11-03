"use client";

import React from "react";
import { Truck, ShieldCheck, Clock, ArrowLeft, Info, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AvailableShippingRateOption } from "@/actions/checkout";
import { formatMoney } from "@/components/checkout/summary/CheckoutSummary";
import { useTranslations } from "@/lib/i18n/context";

interface ShippingStepProps {
  destinationCountry: string;
  shippingRates: AvailableShippingRateOption[];
  selectedRateId: string;
  onSelectRate: (rateId: string) => void;
  currency: string;
  subtotal: number;
  onBack: () => void;
  onContinue: () => void;
  isLoading?: boolean;
}

export default function ShippingStep({
  destinationCountry,
  shippingRates,
  selectedRateId,
  onSelectRate,
  currency,
  subtotal,
  onBack,
  onContinue,
  isLoading = false,
}: ShippingStepProps) {
  const t = useTranslations("checkout");

  const isDomestic =
    destinationCountry.toUpperCase() === "IN" ||
    destinationCountry.toLowerCase().includes("india");

  // Determine transit estimate based on destination
  const getTransitEstimate = () => {
    if (isDomestic) return t("shipping.transitRange.domesticIndia");
    const upper = destinationCountry.toUpperCase();
    if (["US", "CA", "USA", "CANADA", "UNITED STATES"].some((c) => upper.includes(c))) {
      return t("shipping.transitRange.northAmerica");
    }
    if (["AE", "SA", "QA", "KW", "OM", "BH", "UAE", "EMIRATES", "SAUDI"].some((c) => upper.includes(c))) {
      return t("shipping.transitRange.middleEastGcc");
    }
    if (["GB", "UK", "DE", "FR", "IT", "NL", "ES", "CH", "GERMANY", "FRANCE"].some((c) => upper.includes(c))) {
      return t("shipping.transitRange.unitedKingdomEurope");
    }
    if (["AU", "SG", "AUSTRALIA", "SINGAPORE"].some((c) => upper.includes(c))) {
      return t("shipping.transitRange.australiaAsiaPacific");
    }
    return "Estimated Transit: 5–10 business days";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h2 className="text-base font-serif font-medium text-ink flex items-center gap-2">
          <Truck className="w-4 h-4 text-accent-gold" />
          <span>{t("shipping.title")}</span>
        </h2>
        <span className="text-xs text-ink-muted">
          Destination: <strong className="text-ink">{destinationCountry}</strong>
        </span>
      </div>

      {/* Shipping Rate Options List */}
      <div className="space-y-3">
        {shippingRates.map((rate) => {
          const isSelected = selectedRateId === rate.id;
          const isRateFree = rate.isFree || rate.price === 0;

          return (
            <div
              key={rate.id}
              onClick={() => onSelectRate(rate.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                isSelected
                  ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30"
                  : "border-line bg-surface hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="shipping_rate"
                  value={rate.id}
                  checked={isSelected}
                  onChange={() => onSelectRate(rate.id)}
                  className="mt-1 text-accent-navy focus:ring-accent-navy"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink text-sm">{rate.name}</span>
                    {isRateFree && (
                      <span className="text-[10px] uppercase font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Complimentary
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {rate.description ||
                      (isDomestic
                        ? "Insured domestic express surface/air courier with end-to-end milestone tracking."
                        : "Premium air express courier dispatched directly from our Bhadohi atelier.")}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle pt-1">
                    <Clock className="w-3.5 h-3.5 text-accent-gold" />
                    <span>{getTransitEstimate()}</span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0 pt-0.5">
                {isRateFree ? (
                  <span className="font-mono text-sm font-semibold text-emerald-700">
                    Free
                  </span>
                ) : (
                  <span className="font-mono text-sm font-semibold text-ink">
                    {formatMoney(rate.price, currency)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dispatched Logistics Advisories */}
      <div className="rounded-xl border border-line bg-surface-raised p-4 sm:p-5 space-y-3.5 text-xs">
        {/* DAP International Advisory */}
        {!isDomestic && (
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-medium text-ink block">International Delivery Terms (DAP)</span>
              <p className="text-[11px] text-ink-muted leading-relaxed">
                {t("shipping.dapAdvisory")}
              </p>
            </div>
          </div>
        )}

        {/* Courier Partnerships */}
        <div className="flex items-start gap-2.5 pt-2 border-t border-line/60">
          <Truck className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-medium text-ink block">Atelier Courier Dispatch</span>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              {t("shipping.couriersNote")}
            </p>
          </div>
        </div>

        {/* Confirmed Transit Insurance Policy (Decision 5) */}
        <div className="flex items-start gap-2.5 pt-2 border-t border-line/60">
          <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-medium text-ink block">Transit Insurance Policy</span>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              {t("shipping.insuranceNote")}
            </p>
          </div>
        </div>
      </div>

      {/* Step Navigation Controls */}
      <div className="pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-ink-muted hover:text-ink font-medium flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Information</span>
        </button>

        <Button
          type="button"
          onClick={onContinue}
          disabled={isLoading || !selectedRateId}
          className="bg-ink hover:bg-ink/90 text-surface px-8 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all shadow-sm h-11"
        >
          {isLoading ? "Updating..." : "Continue to Payment"}
        </Button>
      </div>
    </div>
  );
}

