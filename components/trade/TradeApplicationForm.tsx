"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  User,
  Package,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  submitTradeApplication,
  TradeApplicationInput,
} from "@/actions/trade-application";
import { trackEnhancedConversionLead } from "@/lib/conversions";
import { tradeConfig } from "@/lib/tradeConfig";

const DRAFT_STORAGE_KEY = "knotiq_trade_application_draft_v1";

const BUSINESS_TYPE_OPTIONS = [
  "Wholesale Distributor / Importer",
  "Retail Boutique / Furniture Showroom",
  "Interior Design Studio",
  "Architectural Firm",
  "Hospitality Procurement / Hotel Developer",
  "E-commerce Retailer",
  "Department Store Buyer",
  "Other Commercial Entity",
];

const CATEGORY_OPTIONS = [
  "Hand-Knotted Rugs (Wool & Silk)",
  "Hand-Tufted Designer Rugs",
  "Flat-Weave & Dhurries (Jute & Cotton)",
  "Hand-Loom & Textural Textures",
  "Custom Sizing & Oversized Carpets",
  "Wall Tapestries & Fiber Art",
  "Artisan Cushions & Handwoven Throws",
];

const VOLUME_OPTIONS = [
  "Opening order / Sampling test",
  "$10,000 - $25,000 / year",
  "$25,000 - $50,000 / year",
  "$50,000 - $100,000 / year",
  "$100,000+ / Multi-container import",
];

const STYLE_OPTIONS = [
  "Modern & Contemporary Minimalist",
  "Traditional & Heritage Persian",
  "Abstract, Painterly & Geometric",
  "Organic Textures & Undyed Wools",
  "Art Deco & Mid-Century Revival",
  "Tribal, Oushak & Bohemian",
];

const HEAR_OPTIONS = [
  "Google / Search Engine",
  "Instagram / Social Media",
  "Trade Show / Design Fair",
  "Industry Colleague / Referral",
  "Architectural Digest / Press",
  "Direct Outreach / Email",
  "Other",
];

const INITIAL_FORM_STATE: TradeApplicationInput = {
  track: "wholesale",
  companyName: "",
  businessType: "",
  website: "",
  country: "",
  city: "",
  yearsInBusiness: "",
  taxId: "",
  contactName: "",
  contactRole: "",
  contactEmail: "",
  contactPhone: "",
  categoriesOfInterest: ["Hand-Knotted Rugs (Wool & Silk)"],
  estimatedVolume: "$25,000 - $50,000 / year",
  preferredStyles: ["Modern & Contemporary Minimalist"],
  customNeeds: false,
  targetMarkets: "",
  hearAboutUs: "Google / Search Engine",
  notes: "",
  honeypot: "",
};

export function TradeApplicationForm() {
  const searchParams = useSearchParams();
  const initialTrackParam = searchParams.get("track");

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<TradeApplicationInput>(() => {
    return {
      ...INITIAL_FORM_STATE,
      track:
        initialTrackParam === "retail"
          ? "retail"
          : initialTrackParam === "designer"
          ? "designer"
          : "wholesale",
    };
  });

  const [draftRestored, setDraftRestored] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [submittedAppId, setSubmittedAppId] = useState<string>("");
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Restore draft from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setFormData((prev) => ({
            ...prev,
            ...parsed,
            // Honor URL track param if present
            track: initialTrackParam === "retail" ? "retail" : parsed.track || prev.track,
          }));
          setDraftRestored(true);
        }
      }
    } catch (e) {
      console.warn("Could not load saved application draft:", e);
    }
  }, [initialTrackParam]);

  // Save draft to sessionStorage whenever formData changes
  useEffect(() => {
    if (!submissionSuccess) {
      try {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
      } catch (e) {
        console.warn("Could not save draft:", e);
      }
    }
  }, [formData, submissionSuccess]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleArrayToggle = (field: "categoriesOfInterest" | "preferredStyles", item: string) => {
    setFormData((prev) => {
      const currentList = prev[field] || [];
      const exists = currentList.includes(item);
      const updated = exists
        ? currentList.filter((i) => i !== item)
        : [...currentList, item];
      return { ...prev, [field]: updated };
    });
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const clearDraft = () => {
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {}
    setFormData({
      ...INITIAL_FORM_STATE,
      track: initialTrackParam === "retail" ? "retail" : "wholesale",
    });
    setCurrentStep(1);
    setDraftRestored(false);
  };

  // Step Validation logic
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
        newErrors.companyName = "Company legal name is required.";
      }
      if (!formData.businessType.trim()) {
        newErrors.businessType = "Please select your primary business type.";
      }
      if (!formData.country.trim()) {
        newErrors.country = "Country is required.";
      }
      if (!formData.city.trim()) {
        newErrors.city = "City is required.";
      }
    } else if (step === 2) {
      if (!formData.contactName.trim() || formData.contactName.trim().length < 2) {
        newErrors.contactName = "Primary contact name is required.";
      }
      if (!formData.contactRole.trim()) {
        newErrors.contactRole = "Job title or role is required.";
      }
      if (!formData.contactEmail.trim() || !formData.contactEmail.includes("@")) {
        newErrors.contactEmail = "Valid business email address is required.";
      }
      if (!formData.contactPhone.trim() || formData.contactPhone.trim().length < 6) {
        newErrors.contactPhone = "Valid phone number with country code is required.";
      }
    } else if (step === 3) {
      if (!formData.categoriesOfInterest || formData.categoriesOfInterest.length === 0) {
        newErrors.categoriesOfInterest = "Please select at least one product category of interest.";
      }
      if (!formData.estimatedVolume) {
        newErrors.estimatedVolume = "Please select an estimated annual sourcing tier.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    // Validate all required steps
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setGeneralError("Please review and complete all required fields before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitTradeApplication(formData);
      if (result.success) {
        setSubmissionSuccess(true);
        const appId = result.applicationId || "TRD-" + Date.now().toString().slice(-6);
        setSubmittedAppId(appId);

        // Google Enhanced Conversions: send normalized email/phone if marketing consent granted
        trackEnhancedConversionLead({
          email: formData.contactEmail,
          phone: formData.contactPhone,
          formName: "trade_application",
          countryCode: formData.country,
          transactionId: appId,
          additionalParams: {
            business_type: formData.businessType,
            track: formData.track,
          },
        });

        try {
          sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {}
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        if (result.errors) {
          setErrors(result.errors);
        }
        setGeneralError(result.message || "Failed to submit application. Please review errors.");
      }
    } catch (err: any) {
      setGeneralError(err?.message || "An unexpected network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // SUBMISSION SUCCESS CONFIRMATION SCREEN
  // =========================================================================
  if (submissionSuccess) {
    return (
      <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-6">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 mb-4">
          Application Received
        </span>

        <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
          Trade Application Submitted
        </h2>

        <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-lg mx-auto mb-6">
          Thank you for applying to the Knotiq Rugs B2B Trade Program on behalf of{" "}
          <strong className="text-stone-900 dark:text-stone-100">{formData.companyName}</strong>.
        </p>

        <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 max-w-md mx-auto text-left text-xs sm:text-sm space-y-2 mb-8">
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-800">
            <span className="text-stone-500 dark:text-stone-400">Reference Number:</span>
            <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
              #{submittedAppId.substring(0, 8).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-800">
            <span className="text-stone-500 dark:text-stone-400">Track Applied:</span>
            <span className="font-medium text-stone-900 dark:text-stone-100 uppercase">
              {formData.track}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-800">
            <span className="text-stone-500 dark:text-stone-400">Confirmation Sent To:</span>
            <span className="font-medium text-stone-900 dark:text-stone-100">
              {formData.contactEmail}
            </span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-stone-500 dark:text-stone-400">Response SLA:</span>
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {tradeConfig.responseTimeText}
            </span>
          </div>
        </div>

        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mb-8 max-w-md mx-auto">
          Our trade verification committee will review your company registration and tax credentials.
          Upon approval, login credentials to the B2B Trade Portal will be dispatched to your email.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/trade"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors"
          >
            Back to Trade Overview
          </Link>
          <Link
            href="/rugs"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-750 transition-colors"
          >
            Explore Master Rugs
          </Link>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4-STEP WIZARD UI
  // =========================================================================
  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Draft Restored Banner */}
      {draftRestored && (
        <div className="mb-6 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>We restored your saved application draft from your previous session.</span>
          </div>
          <button
            type="button"
            onClick={clearDraft}
            className="text-amber-800 dark:text-amber-300 font-semibold underline hover:text-amber-950 shrink-0 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* Progress Stepper */}
      <div className="mb-10">
        <div className="flex items-center justify-between relative mb-2">
          {/* Progress bar background line */}
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-stone-200 dark:bg-stone-800 -z-0" />
          <div
            className="absolute top-1/2 left-0 -translate-y-1/2 h-0.5 bg-amber-600 dark:bg-amber-500 transition-all duration-300 -z-0"
            style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
          />

          {/* Stepper Nodes */}
          {[
            { num: 1, label: "Business", icon: Building2 },
            { num: 2, label: "Contact", icon: User },
            { num: 3, label: "Sourcing", icon: Package },
            { num: 4, label: "Review", icon: FileCheck2 },
          ].map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            const Icon = s.icon;
            return (
              <div key={s.num} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 ring-4 ring-amber-100 dark:ring-amber-950/60"
                      : "bg-stone-100 dark:bg-stone-800 text-stone-400 border border-stone-200 dark:border-stone-700"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span
                  className={`mt-2 text-[11px] uppercase tracking-wider font-semibold ${
                    isCurrent
                      ? "text-stone-900 dark:text-stone-100"
                      : "text-stone-400 dark:text-stone-500"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Form Container */}
      <form
        onSubmit={handleSubmit}
        data-clarity-mask="True"
        className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm"
      >
        {/* Honeypot field (hidden from view and assistive tech) */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor="b_company_fax">Leave this field blank</label>
          <input
            type="text"
            id="b_company_fax"
            name="honeypot"
            value={formData.honeypot || ""}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Global Error Banner */}
        {generalError && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs sm:text-sm text-red-800 dark:text-red-300 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>{generalError}</span>
          </div>
        )}

        {/* =====================================================================
            STEP 1: BUSINESS PROFILE
            ===================================================================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">
                Step 1 &bull; Business Information
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                Tell us about your organization and preferred partnership track.
              </p>
            </div>

            {/* Partnership Track Selector */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-2">
                Preferred Partnership Track <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, track: "wholesale" }))}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    formData.track === "wholesale"
                      ? "border-amber-600 bg-amber-50/50 dark:border-amber-500 dark:bg-amber-950/20 ring-2 ring-amber-500/20"
                      : "border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif font-medium text-stone-900 dark:text-stone-100 text-sm">
                      Wholesale &amp; Importer
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                      Containers / Volume
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Regional distributors, furniture chains, hospitality procurement.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, track: "retail" }))}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    formData.track === "retail"
                      ? "border-amber-600 bg-amber-50/50 dark:border-amber-500 dark:bg-amber-950/20 ring-2 ring-amber-500/20"
                      : "border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif font-medium text-stone-900 dark:text-stone-100 text-sm">
                      Retail &amp; Boutique
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                      Showrooms
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    High-end furniture stores, design showrooms, curated rug galleries.
                  </p>
                </button>
              </div>
            </div>

            {/* Company Legal Name */}
            <div>
              <label
                htmlFor="companyName"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Company Legal Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Atelier Noir Interiors LLC"
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.companyName ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              />
              {errors.companyName && (
                <p className="text-xs text-red-500 mt-1">{errors.companyName}</p>
              )}
            </div>

            {/* Business Type */}
            <div>
              <label
                htmlFor="businessType"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Business Classification <span className="text-red-500">*</span>
              </label>
              <select
                id="businessType"
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.businessType ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              >
                <option value="">Select your organization type</option>
                {BUSINESS_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.businessType && (
                <p className="text-xs text-red-500 mt-1">{errors.businessType}</p>
              )}
            </div>

            {/* Website / Portfolio */}
            <div>
              <label
                htmlFor="website"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Website or Social Portfolio <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                id="website"
                name="website"
                value={formData.website || ""}
                onChange={handleChange}
                placeholder="https://example.com or @instagram_handle"
                className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Country and City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="country"
                  className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
                >
                  Country / Territory <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="e.g. United States, UAE, UK, Australia"
                  className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                    errors.country ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                  }`}
                />
                {errors.country && (
                  <p className="text-xs text-red-500 mt-1">{errors.country}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
                >
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Dubai, New York, London"
                  className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                    errors.city ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                  }`}
                />
                {errors.city && (
                  <p className="text-xs text-red-500 mt-1">{errors.city}</p>
                )}
              </div>
            </div>

            {/* Years in Business and Tax ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="yearsInBusiness"
                  className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
                >
                  Years in Business <span className="text-stone-400 font-normal">(Optional)</span>
                </label>
                <select
                  id="yearsInBusiness"
                  name="yearsInBusiness"
                  value={formData.yearsInBusiness || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                >
                  <option value="">Select operational age</option>
                  <option value="New venture (< 1 year)">New venture (&lt; 1 year)</option>
                  <option value="1 - 3 years">1 - 3 years</option>
                  <option value="3 - 5 years">3 - 5 years</option>
                  <option value="5 - 10 years">5 - 10 years</option>
                  <option value="10+ years established">10+ years established</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="taxId"
                  className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
                >
                  Tax ID / VAT / Resale Cert <span className="text-stone-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="taxId"
                  name="taxId"
                  value={formData.taxId || ""}
                  onChange={handleChange}
                  placeholder="e.g. TRN / VAT / Resale No."
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                />
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 2: CONTACT DETAILS
            ===================================================================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">
                Step 2 &bull; Primary Contact Details
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                Designate the account principal for commercial communications and trade invoicing.
              </p>
            </div>

            {/* Contact Name */}
            <div>
              <label
                htmlFor="contactName"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Contact Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="contactName"
                name="contactName"
                value={formData.contactName}
                onChange={handleChange}
                placeholder="e.g. Elena Rostova"
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.contactName ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              />
              {errors.contactName && (
                <p className="text-xs text-red-500 mt-1">{errors.contactName}</p>
              )}
            </div>

            {/* Contact Role */}
            <div>
              <label
                htmlFor="contactRole"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Job Title / Corporate Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="contactRole"
                name="contactRole"
                value={formData.contactRole}
                onChange={handleChange}
                placeholder="e.g. Senior Buyer / Managing Director / Principal Designer"
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.contactRole ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              />
              {errors.contactRole && (
                <p className="text-xs text-red-500 mt-1">{errors.contactRole}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="contactEmail"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Business Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder="name@company.com"
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.contactEmail ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              />
              {errors.contactEmail && (
                <p className="text-xs text-red-500 mt-1">{errors.contactEmail}</p>
              )}
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                Your portal access credentials and RFQ quotes will be delivered to this address.
              </p>
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="contactPhone"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Direct Phone / WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="+1 555 123 4567 or +971 50 123 4567"
                className={`w-full px-4 py-3 rounded-xl border bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors ${
                  errors.contactPhone ? "border-red-500" : "border-stone-200 dark:border-stone-700"
                }`}
              />
              {errors.contactPhone && (
                <p className="text-xs text-red-500 mt-1">{errors.contactPhone}</p>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 3: SOURCING PROFILE & VOLUME
            ===================================================================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">
                Step 3 &bull; Sourcing Profile &amp; Volume
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                Help us align production looms and sample swatch kits to your project demands.
              </p>
            </div>

            {/* Categories of Interest */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-2">
                Weaving Crafts of Interest <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CATEGORY_OPTIONS.map((cat) => {
                  const isSelected = formData.categoriesOfInterest.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleArrayToggle("categoriesOfInterest", cat)}
                      className={`p-3 rounded-xl text-left border text-xs sm:text-sm flex items-center justify-between transition-colors ${
                        isSelected
                          ? "border-amber-600 bg-amber-50/60 dark:border-amber-500 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100 font-medium"
                          : "border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-850"
                      }`}
                    >
                      <span>{cat}</span>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 ml-2" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-stone-300 dark:border-stone-600 shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>
              {errors.categoriesOfInterest && (
                <p className="text-xs text-red-500 mt-1">{errors.categoriesOfInterest}</p>
              )}
            </div>

            {/* Estimated Annual Volume */}
            <div>
              <label
                htmlFor="estimatedVolume"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Projected Sourcing Volume Tier <span className="text-red-500">*</span>
              </label>
              <select
                id="estimatedVolume"
                name="estimatedVolume"
                value={formData.estimatedVolume}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              >
                {VOLUME_OPTIONS.map((vol) => (
                  <option key={vol} value={vol}>
                    {vol}
                  </option>
                ))}
              </select>
            </div>

            {/* Preferred Design Aesthetics */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-2">
                Preferred Aesthetics <span className="text-stone-400 font-normal">(Select all that apply)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLE_OPTIONS.map((style) => {
                  const isSelected = (formData.preferredStyles || []).includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => handleArrayToggle("preferredStyles", style)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        isSelected
                          ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 border-stone-900"
                          : "border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Sizing & Private Label Toggle */}
            <div className="pt-2">
              <label className="flex items-start gap-3 p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-850 cursor-pointer">
                <input
                  type="checkbox"
                  name="customNeeds"
                  checked={formData.customNeeds}
                  onChange={handleChange}
                  className="mt-1 w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="block text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100">
                    We require custom bespoke sizing and/or private labeling
                  </span>
                  <span className="block text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Includes custom woven labels, branded packaging, CAD renderings, and corner strike-offs.
                  </span>
                </div>
              </label>
            </div>

            {/* Target Geographic Markets */}
            <div>
              <label
                htmlFor="targetMarkets"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Target Markets / Client Distribution <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                id="targetMarkets"
                name="targetMarkets"
                value={formData.targetMarkets || ""}
                onChange={handleChange}
                placeholder="e.g. GCC, North America, High-End Residential, Luxury Hotels"
                className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              />
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 4: REVIEW & SUBMIT
            ===================================================================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">
                Step 4 &bull; Review &amp; Submit Application
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                Please confirm your details prior to committee submission.
              </p>
            </div>

            {/* Summary Review Card */}
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 text-xs sm:text-sm space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Track:</span>
                <span className="font-semibold text-stone-900 dark:text-stone-100 uppercase">
                  {formData.track} Track
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Company:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {formData.companyName} ({formData.businessType})
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Location:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {formData.city}, {formData.country}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Primary Contact:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {formData.contactName} ({formData.contactRole})
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Email:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {formData.contactEmail}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                <span className="text-stone-500">Volume Tier:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100">
                  {formData.estimatedVolume}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Selected Crafts:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100 text-right">
                  {formData.categoriesOfInterest.length} selected
                </span>
              </div>
            </div>

            {/* How did you hear about us? */}
            <div>
              <label
                htmlFor="hearAboutUs"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                How Did You Hear About Knotiq? <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <select
                id="hearAboutUs"
                name="hearAboutUs"
                value={formData.hearAboutUs || ""}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              >
                {HEAR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Additional Project Notes */}
            <div>
              <label
                htmlFor="notes"
                className="block text-xs uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Additional Notes or Project Requirements <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes || ""}
                onChange={handleChange}
                placeholder="Share any upcoming hospitality projects, specific loom questions, or custom packaging preferences..."
                className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              />
            </div>

            {/* Verification & Consent Disclaimer */}
            <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs text-stone-500 dark:text-stone-400 space-y-1.5">
              <p>
                By submitting this application, you verify that you are an authorized representative of the
                business entity named above. Trade pricing is strictly confidential and protected by
                contractual commercial confidentiality.
              </p>
              <p className="text-stone-400 dark:text-stone-500">
                {tradeConfig.dataRetentionNote}
              </p>
            </div>
          </div>
        )}

        {/* =====================================================================
            WIZARD CONTROLS (BACK & NEXT / SUBMIT)
            ===================================================================== */}
        <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-4">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <Link
              href="/trade"
              className="text-xs font-medium text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
            >
              Cancel
            </Link>
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-sm"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-amber-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-amber-700 transition-colors shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <span>Submit Trade Application</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
