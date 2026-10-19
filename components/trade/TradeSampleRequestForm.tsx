"use client";

import React, { useState } from "react";
import {
  PackageCheck,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Truck,
  Sparkles,
} from "lucide-react";
import { submitSampleRequest } from "@/actions/trade-samples";
import { toast } from "sonner";
import { tradeConfig } from "@/lib/tradeConfig";

interface SampleOption {
  id: string;
  title: string;
  craft: string;
  material: string;
  description: string;
}

const AVAILABLE_SWATCHES: SampleOption[] = [
  {
    id: "knotted-wool-silk",
    title: "Hand-Knotted Semi-Worsted Wool & Silk",
    craft: "Hand-Knotted",
    material: "80% New Zealand Wool / 20% Genuine Mulberry Silk",
    description: "100+ knots/sq.in. Demonstrates heirloom pile luster, knot density, and tip-carving.",
  },
  {
    id: "knotted-pure-wool",
    title: "Hand-Knotted Pure Highland Wool",
    craft: "Hand-Knotted",
    material: "100% Hand-Spun New Zealand Wool",
    description: "Deep organic lanolin feel, exceptional acoustic insulation and foot resilience.",
  },
  {
    id: "tufted-botanical-silk",
    title: "Hand-Tufted Architectural Plush with Silk Relief",
    craft: "Hand-Tufted",
    material: "Pure Wool with Botanical Silk Carving",
    description: "High-density 4.5 lb/sq.yd plush construction with multi-level beveled grooves.",
  },
  {
    id: "handloom-ribbed",
    title: "Hand-Loom Micro-Ribbed Minimalist Swatch",
    craft: "Hand-Loom",
    material: "100% Un-dyed Natural Wool & Cotton Warp",
    description: "Subtle textural ribbing for serene contemporary hospitality and residential projects.",
  },
  {
    id: "flatweave-jute-wool",
    title: "Flat-Weave Reversible Artisan Dhurrie",
    craft: "Flat-Weave",
    material: "Organic Jute & Coarse Wool Blend",
    description: "Durable geometric weave, low profile (4mm), fully reversible surface.",
  },
  {
    id: "pom-pom-kit",
    title: "Atelier Yarn Tuft Pom-Pom Box (50 Shades)",
    craft: "Yarn Dye Sample",
    material: "Swiss Dyestuff on New Zealand Wool",
    description: "Curated physical yarn pom-poms for direct client color selection and Pantone matching.",
  },
];

interface TradeSampleRequestFormProps {
  companyName: string;
}

export function TradeSampleRequestForm({ companyName }: TradeSampleRequestFormProps) {
  const [selectedSwatchIds, setSelectedSwatchIds] = useState<string[]>([
    "knotted-wool-silk",
    "tufted-botanical-silk",
  ]);

  const [shippingName, setShippingName] = useState("");
  const [shippingStreet, setShippingStreet] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingCountry, setShippingCountry] = useState("");
  const [shippingZip, setShippingZip] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNumber, setSubmittedNumber] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleSwatch = (id: string) => {
    setSelectedSwatchIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSwatchIds.length === 0) {
      setErrorMsg("Please select at least one material swatch.");
      return;
    }
    if (!shippingName || !shippingStreet || !shippingCity || !shippingCountry || !shippingZip || !shippingPhone) {
      setErrorMsg("Please complete all required shipping address fields.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const items = AVAILABLE_SWATCHES.filter((s) => selectedSwatchIds.includes(s.id)).map((s) => ({
      title: s.title,
      craft: s.craft,
      material: s.material,
    }));

    try {
      const result = await submitSampleRequest({
        items,
        shippingName,
        shippingStreet,
        shippingCity,
        shippingState,
        shippingCountry,
        shippingZip,
        shippingPhone,
        notes,
      });

      if (result.success && result.requestNumber) {
        setSubmittedNumber(result.requestNumber);
        toast.success(`Sample request #${result.requestNumber} logged!`);
      } else {
        setErrorMsg(result.message || "Failed to submit sample request. Please try again.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "An unexpected error occurred. Please contact concierge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedNumber) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center max-w-2xl mx-auto shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-6">
          <PackageCheck className="w-9 h-9" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 mb-3">
          Swatch Request Dispatched to Atelier
        </span>

        <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
          Sample Request Logged
        </h2>

        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto mb-6">
          Your sample kit order has been queued for courier preparation.
          Tracking documentation via DHL Express will be emailed upon parcel pickup.
        </p>

        <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs sm:text-sm space-y-2 mb-8 max-w-sm mx-auto text-left">
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
            <span className="text-stone-500">Request Number:</span>
            <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
              #{submittedNumber}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
            <span className="text-stone-500">Recipient:</span>
            <span className="font-medium text-stone-900 dark:text-stone-100">{shippingName}</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-stone-500">Swatches Selected:</span>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {selectedSwatchIds.length} material kits
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmittedNumber(null);
            setSelectedSwatchIds(["knotted-wool-silk"]);
          }}
          className="px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Sample Policy Note */}
      <div className="p-5 rounded-2xl bg-stone-100/70 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-stone-900 dark:text-stone-100 block mb-0.5">
            Authentic Artisan Sample Swatches
          </span>
          <p className="leading-relaxed">
            {tradeConfig.commercialTerms.samplePolicyText}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Swatch Selection Grid */}
      <div>
        <label className="block text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-100 mb-3">
          1. Select Material Swatches ({selectedSwatchIds.length} selected)
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AVAILABLE_SWATCHES.map((swatch) => {
            const isSelected = selectedSwatchIds.includes(swatch.id);
            return (
              <div
                key={swatch.id}
                onClick={() => toggleSwatch(swatch.id)}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "border-amber-600 bg-amber-50/50 dark:border-amber-500 dark:bg-amber-950/20 ring-2 ring-amber-500/20"
                    : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-850"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400">
                      {swatch.craft}
                    </span>
                    <h4 className="font-serif text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100">
                      {swatch.title}
                    </h4>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isSelected ? "bg-amber-600 text-white" : "border border-stone-300 dark:border-stone-600"
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                </div>

                <p className="text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  {swatch.material}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                  {swatch.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shipping Address Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
          <Truck className="w-4 h-4 text-stone-400" />
          <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100">
            2. Courier Delivery Address
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Recipient Name / Attention <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Elena Rostova (Attn: Materials Library)"
              value={shippingName}
              onChange={(e) => setShippingName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Contact Phone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. +1 555 123 4567 (For courier dispatch)"
              value={shippingPhone}
              onChange={(e) => setShippingPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Studio / Gallery Suite, Street Address"
            value={shippingStreet}
            onChange={(e) => setShippingStreet(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="City"
              value={shippingCity}
              onChange={(e) => setShippingCity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              State / Region
            </label>
            <input
              type="text"
              placeholder="State"
              value={shippingState}
              onChange={(e) => setShippingState(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Postal Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="ZIP / Postal"
              value={shippingZip}
              onChange={(e) => setShippingZip(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Country <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Country"
              value={shippingCountry}
              onChange={(e) => setShippingCountry(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
            Special Courier Instructions <span className="text-stone-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Leave with building reception / Studio door code..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-8 py-3.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Ordering Swatches...</span>
            </>
          ) : (
            <>
              <PackageCheck className="w-4 h-4" />
              <span>Request Courier Swatch Dispatch</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
