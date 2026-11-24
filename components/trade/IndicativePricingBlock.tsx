import React from "react";
import { COMPANY_FACTS } from "@/lib/company-facts";
import { Tag, Info } from "lucide-react";

export function IndicativePricingBlock() {
  const pricing = COMPANY_FACTS.wholesale.indicativePricing;
  if (!pricing) {
    return null;
  }

  return (
    <section className="my-12 p-6 sm:p-8 rounded-xs bg-surface border border-line">
      <div className="flex items-center gap-2.5 mb-3">
        <Tag className="w-4 h-4 text-accent-terracotta" />
        <span className="text-eyebrow text-accent-terracotta">
          Indicative Export Pricing (FOB / Ex-Factory)
        </span>
      </div>
      <h3 className="font-serif text-2xl text-ink font-medium mb-2">
        Indicative Loom Production Tiers
      </h3>
      <p className="text-xs sm:text-sm text-ink-muted mb-6 max-w-2xl font-light leading-relaxed">
        Below are indicative factory-direct pricing benchmarks per square foot. Final quotations depend on fiber composition, knot density, and order volume.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {pricing.handKnottedPerSqFt && (
          <div className="p-4 rounded-xs bg-bg border border-line">
            <span className="text-[11px] uppercase tracking-wider text-ink-muted font-medium block mb-1">
              Master Hand-Knotted
            </span>
            <div className="font-serif text-2xl font-medium text-ink">
              {pricing.currency || "$"}{pricing.handKnottedPerSqFt}
              <span className="text-xs font-sans text-ink-muted font-normal"> / sq ft</span>
            </div>
          </div>
        )}
        {pricing.handTuftedPerSqFt && (
          <div className="p-4 rounded-xs bg-bg border border-line">
            <span className="text-[11px] uppercase tracking-wider text-ink-muted font-medium block mb-1">
              Architectural Hand-Tufted
            </span>
            <div className="font-serif text-2xl font-medium text-ink">
              {pricing.currency || "$"}{pricing.handTuftedPerSqFt}
              <span className="text-xs font-sans text-ink-muted font-normal"> / sq ft</span>
            </div>
          </div>
        )}
        {pricing.flatWeavePerSqFt && (
          <div className="p-4 rounded-xs bg-bg border border-line">
            <span className="text-[11px] uppercase tracking-wider text-ink-muted font-medium block mb-1">
              Flat-Weave Dhurrie
            </span>
            <div className="font-serif text-2xl font-medium text-ink">
              {pricing.currency || "$"}{pricing.flatWeavePerSqFt}
              <span className="text-xs font-sans text-ink-muted font-normal"> / sq ft</span>
            </div>
          </div>
        )}
      </div>

      {pricing.notes && (
        <div className="flex items-start gap-2 mt-4 pt-4 border-t border-line text-xs text-ink-muted">
          <Info className="w-3.5 h-3.5 text-accent-terracotta shrink-0 mt-0.5" />
          <p>{pricing.notes}</p>
        </div>
      )}
    </section>
  );
}
