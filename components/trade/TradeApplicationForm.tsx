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
  Upload,
  FileText,
  Trash2,
  ShieldCheck,
  MailCheck,
  KeyRound,
  ExternalLink,
} from "lucide-react";
import {
  submitTradeApplication,
  TradeApplicationInput,
  type UploadedDoc,
} from "@/actions/trade-application";
import {
  sendApplicationVerificationCode,
  verifyApplicationCode,
} from "@/actions/trade-verification";
import { trackEnhancedConversionLead } from "@/lib/conversions";
import { tradeConfig } from "@/lib/tradeConfig";
import { z } from "zod";

const DRAFT_STORAGE_KEY = "knotiq_trade_application_draft_v2";

const COUNTRY_OPTIONS = [
  { code: "US", name: "United States", dial: "+1" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "QA", name: "Qatar", dial: "+974" },
  { code: "KW", name: "Kuwait", dial: "+965" },
  { code: "BH", name: "Bahrain", dial: "+973" },
  { code: "OM", name: "Oman", dial: "+968" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "AU", name: "Australia", dial: "+61" },
  { code: "CA", name: "Canada", dial: "+1" },
  { code: "DE", name: "Germany", dial: "+49" },
  { code: "FR", name: "France", dial: "+33" },
  { code: "IT", name: "Italy", dial: "+39" },
  { code: "CH", name: "Switzerland", dial: "+41" },
  { code: "NL", name: "Netherlands", dial: "+31" },
  { code: "ES", name: "Spain", dial: "+34" },
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "JP", name: "Japan", dial: "+81" },
  { code: "NZ", name: "New Zealand", dial: "+64" },
  { code: "OTHER", name: "Other Country", dial: "+" },
];

const BUSINESS_TYPE_OPTIONS = [
  "Wholesale Distributor / Regional Importer",
  "Retail Boutique / Furniture Showroom",
  "Licensed Interior Designer / Architecture Studio",
  "Hospitality Procurement / Hotel Developer",
  "Online Furnishing Retailer / E-Commerce",
  "Commercial Project Contractor",
  "Other Commercial Entity",
];

const CATEGORY_OPTIONS = [
  "Hand-Knotted Rugs (Wool & Pure Silk)",
  "Hand-Tufted Architectural Rugs",
  "Flat-Weave & Dhurries (Jute & Cotton)",
  "Hand-Loom & Textural Wool Textures",
  "Custom Sizing & Oversized Monumental Carpets",
  "Wall Tapestries & Fiber Art",
  "Material Swatch Library Box Sets",
];

const VOLUME_OPTIONS = [
  "Initial sampling / Custom client commission ($5k - $15k)",
  "$15,000 - $35,000 / year",
  "$35,000 - $75,000 / year",
  "$75,000 - $150,000 / year",
  "$150,000+ / Multi-container import",
];

const STYLE_OPTIONS = [
  "Modern Minimalist & Architectural Wools",
  "Traditional Persian & Heritage Oushak",
  "Abstract, Painterly & Textured Silks",
  "Organic Undyed Textures & Natural Fibers",
  "Art Deco & Mid-Century Revival",
  "Bespoke Monogram & Hospitality Custom Weaves",
];

const HEAR_OPTIONS = [
  "Industry Recommendation / Colleague Referral",
  "Google Search / B2B Rug Manufacturer",
  "Architectural Digest / Design Publication",
  "Instagram / Social Media",
  "International Trade Fair / Exhibition",
  "Direct Trade Outreach / Concierge Liaison",
  "Other",
];

export function TradeApplicationForm() {
  const searchParams = useSearchParams();
  const initialTrackParam = searchParams.get("track");

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<TradeApplicationInput>(() => {
    return {
      track:
        initialTrackParam === "retail"
          ? "retail"
          : initialTrackParam === "designer"
          ? "designer"
          : "wholesale",
      companyName: "",
      tradingName: "",
      businessType: "",
      registrationNumber: "",
      taxId: "",
      website: "",
      instagram: "",
      portfolioUrl: "",
      country: "United States",
      city: "",
      streetAddress: "",
      postalCode: "",
      yearsInBusiness: "",
      contactName: "",
      contactRole: "",
      contactEmail: "",
      contactPhone: "",
      verificationToken: "",
      categoriesOfInterest: ["Hand-Knotted Rugs (Wool & Pure Silk)"],
      estimatedVolume: "$35,000 - $75,000 / year",
      preferredStyles: ["Modern Minimalist & Architectural Wools"],
      customNeeds: false,
      targetMarkets: "",
      hearAboutUs: "Industry Recommendation / Colleague Referral",
      notes: "",
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      documents: [],
      honeypot: "",
    };
  });

  const [draftRestored, setDraftRestored] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [submittedAppNumber, setSubmittedAppNumber] = useState<string>("");
  const [submittedTrackingToken, setSubmittedTrackingToken] = useState<string>("");
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Email verification state
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpInput, setOtpInput] = useState<string>("");
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState<string | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState<boolean>(false);

  // Document upload state
  const [isUploadingDoc, setIsUploadingDoc] = useState<boolean>(false);
  const [selectedDocType, setSelectedDocType] = useState<UploadedDoc["documentType"]>("BUSINESS_REGISTRATION");

  const isDesignerWithLink =
    formData.track === "designer" &&
    Boolean(
      (formData.portfolioUrl && formData.portfolioUrl.trim()) ||
      (formData.website && formData.website.trim()) ||
      (formData.instagram && formData.instagram.trim())
    );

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
            track:
              initialTrackParam === "retail"
                ? "retail"
                : initialTrackParam === "designer"
                ? "designer"
                : parsed.track || prev.track,
          }));
          if (parsed.verificationToken) {
            setIsEmailVerified(true);
          }
          setDraftRestored(true);
        }
      }
    } catch (e) {
      console.warn("Could not load saved application draft:", e);
    }
  }, [initialTrackParam]);

  // Save draft whenever formData changes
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
    if (name === "contactEmail") {
      // If user edits email, reset verified state
      setIsEmailVerified(false);
      setOtpSent(false);
      setFormData((prev) => ({ ...prev, verificationToken: "" }));
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountryName = e.target.value;
    const countryObj = COUNTRY_OPTIONS.find((c) => c.name === selectedCountryName);
    setFormData((prev) => ({
      ...prev,
      country: selectedCountryName,
      contactPhone: prev.contactPhone ? prev.contactPhone : countryObj?.dial || "",
    }));
  };

  const handleArrayToggle = (field: "categoriesOfInterest" | "preferredStyles", item: string) => {
    setFormData((prev) => {
      const currentList = prev[field] || [];
      const exists = currentList.includes(item);
      const updated = exists ? currentList.filter((i) => i !== item) : [...currentList, item];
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
      track: "wholesale",
      companyName: "",
      tradingName: "",
      businessType: "",
      registrationNumber: "",
      taxId: "",
      website: "",
      instagram: "",
      portfolioUrl: "",
      country: "United States",
      city: "",
      streetAddress: "",
      postalCode: "",
      yearsInBusiness: "",
      contactName: "",
      contactRole: "",
      contactEmail: "",
      contactPhone: "",
      verificationToken: "",
      categoriesOfInterest: ["Hand-Knotted Rugs (Wool & Pure Silk)"],
      estimatedVolume: "$35,000 - $75,000 / year",
      preferredStyles: ["Modern Minimalist & Architectural Wools"],
      customNeeds: false,
      targetMarkets: "",
      hearAboutUs: "Industry Recommendation / Colleague Referral",
      notes: "",
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      documents: [],
      honeypot: "",
    });
    setIsEmailVerified(false);
    setOtpSent(false);
    setCurrentStep(1);
    setDraftRestored(false);
  };

  // =========================================================================
  // EMAIL OTP VERIFICATION HANDLERS
  // =========================================================================
  const handleSendOtp = async () => {
    setOtpError(null);
    setOtpSuccessMsg(null);
    if (!formData.contactEmail.trim() || !formData.contactEmail.includes("@")) {
      setOtpError("Please enter a valid business email address before requesting a code.");
      return;
    }

    setIsSendingOtp(true);
    try {
      const result = await sendApplicationVerificationCode(formData.contactEmail);
      if (result.success) {
        setOtpSent(true);
        setOtpSuccessMsg(`6-digit code sent to ${formData.contactEmail}. Please check your inbox.`);
      } else {
        setOtpError(result.message);
      }
    } catch (err: any) {
      setOtpError(err?.message || "Failed to send verification code. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    setOtpSuccessMsg(null);
    if (otpInput.trim().length !== 6) {
      setOtpError("Please enter the complete 6-digit numeric verification code.");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const result = await verifyApplicationCode(formData.contactEmail, otpInput);
      if (result.success && result.verificationToken) {
        setFormData((prev) => ({ ...prev, verificationToken: result.verificationToken! }));
        setIsEmailVerified(true);
        setOtpSuccessMsg("Business email verified successfully.");
        if (errors.contactEmail) {
          setErrors((prev) => {
            const next = { ...prev };
            delete next.contactEmail;
            return next;
          });
        }
      } else {
        setOtpError(result.message);
      }
    } catch (err: any) {
      setOtpError(err?.message || "Verification failed. Please check the code or request a new one.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // =========================================================================
  // DOCUMENT UPLOAD HANDLER (PRIVATE STORAGE)
  // =========================================================================
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingDoc(true);
    setGeneralError(null);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("documentType", selectedDocType);

      const res = await fetch("/api/trade/upload-doc", {
        method: "POST",
        body,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "File upload failed.");
      }

      const newDoc: UploadedDoc = {
        documentType: selectedDocType,
        fileName: json.fileName,
        fileReference: json.fileReference,
        fileSize: json.fileSize,
        mimeType: json.mimeType,
      };

      setFormData((prev) => ({
        ...prev,
        documents: [...(prev.documents || []), newDoc],
      }));
    } catch (err: any) {
      setGeneralError(err?.message || "Could not upload document.");
    } finally {
      setIsUploadingDoc(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleRemoveDoc = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((_, i) => i !== index),
    }));
  };

  // =========================================================================
  // STEP VALIDATION
  // =========================================================================
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
        newErrors.companyName = "Company legal name is required.";
      }
      if (!formData.businessType.trim()) {
        newErrors.businessType = "Please select your business classification.";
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
      if (!isEmailVerified) {
        newErrors.contactEmail = "You must verify your business email with a 6-digit code before continuing.";
      }
      if (!formData.contactPhone.trim() || formData.contactPhone.trim().length < 6) {
        newErrors.contactPhone = "Valid phone number with country dial code is required.";
      }
    } else if (step === 3) {
      if (!formData.categoriesOfInterest || formData.categoriesOfInterest.length === 0) {
        newErrors.categoriesOfInterest = "Please select at least one product category.";
      }
      if (!formData.estimatedVolume) {
        newErrors.estimatedVolume = "Please select an estimated sourcing tier.";
      }
    } else if (step === 4) {
      if (!formData.acceptTradeTerms) {
        newErrors.acceptTradeTerms = "You must accept the Trade Agreement terms to submit.";
      }
      if (!formData.acceptPrivacyPolicy) {
        newErrors.acceptPrivacyPolicy = "You must accept the Privacy Policy to submit.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validateStep(4)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitTradeApplication(formData);

      if (result.success && result.applicationNumber) {
        try {
          sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {}
        setSubmittedAppNumber(result.applicationNumber);
        setSubmittedTrackingToken(result.trackingToken || "");
        setSubmissionSuccess(true);
        trackEnhancedConversionLead({
          email: formData.contactEmail,
          phone: formData.contactPhone,
          formName: "trade_application",
          countryCode: formData.country,
          additionalParams: {
            companyName: formData.companyName,
            city: formData.city,
            track: formData.track,
          },
        });
      } else {
        if (result.errors) {
          setErrors(result.errors);
        }
        setGeneralError(result.message || "Application submission failed. Please review your details.");
      }
    } catch (err: any) {
      setGeneralError(err?.message || "A network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================================
  // CONFIRMATION SCREEN
  // =========================================================================
  if (submissionSuccess) {
    const publicTrackingUrl = `/trade/status?ref=${encodeURIComponent(submittedAppNumber)}&token=${encodeURIComponent(submittedTrackingToken)}`;

    return (
      <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-xs bg-surface border border-line shadow-xs text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-6">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <span className="inline-block px-3 py-1 rounded-xs text-xs font-semibold uppercase tracking-wider bg-bg text-ink border border-line mb-4">
          Application Received &bull; Under Committee Review
        </span>

        <h2 className="font-serif text-2xl sm:text-3xl text-ink font-medium mb-3">
          Trade Application Successfully Submitted
        </h2>

        <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-lg mx-auto mb-6">
          Thank you for applying to the Knotiq Rugs B2B Trade Program on behalf of{" "}
          <strong className="text-ink">{formData.companyName}</strong>.
        </p>

        <div className="p-5 rounded-xs bg-bg border border-line max-w-md mx-auto text-left text-xs sm:text-sm space-y-2 mb-8">
          <div className="flex justify-between items-center pb-2 border-b border-line">
            <span className="text-ink-muted">Application Reference:</span>
            <span className="font-mono font-bold text-ink">{submittedAppNumber}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-line">
            <span className="text-ink-muted">Partnership Track:</span>
            <span className="font-medium text-ink uppercase">{formData.track}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-line">
            <span className="text-ink-muted">Verified Email:</span>
            <span className="font-medium text-ink">{formData.contactEmail}</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-ink-muted">Review SLA:</span>
            <span className="font-semibold text-accent-terracotta">{tradeConfig.responseTimeText}</span>
          </div>
        </div>

        {/* Live Tokenized Status Link */}
        <div className="p-5 rounded-xs bg-surface border border-line text-left mb-8 max-w-md mx-auto">
          <h4 className="text-xs uppercase tracking-wider font-semibold text-ink flex items-center gap-2 mb-1.5">
            <KeyRound className="w-3.5 h-3.5 text-accent-terracotta" />
            <span>Tokenized Application Tracker</span>
          </h4>
          <p className="text-xs text-ink-muted leading-relaxed mb-4">
            You can monitor real-time review progress, upload supplementary documents, and respond to committee inquiries without creating an account:
          </p>
          <Link
            href={publicTrackingUrl}
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xs bg-accent-navy text-bg text-xs font-semibold uppercase tracking-wider hover:bg-accent-navy-hover transition-colors"
          >
            <span>Track My Application</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed mb-8 max-w-md mx-auto">
          Our trade credential committee is reviewing your business details and verification documents.
          A confirmation copy with your tracking link has also been dispatched to your email.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/trade"
            className="w-full sm:w-auto px-6 py-3 rounded-xs bg-ink text-bg text-xs font-semibold uppercase tracking-wider hover:bg-ink/90 transition-colors"
          >
            Back to Trade Overview
          </Link>
          <Link
            href="/rugs"
            className="w-full sm:w-auto px-6 py-3 rounded-xs bg-surface border border-line text-ink text-xs font-semibold uppercase tracking-wider hover:border-ink transition-colors"
          >
            Explore Catalog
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
        <div className="mb-6 p-3.5 rounded-xs bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Restored your saved application draft from your previous session.</span>
          </div>
          <button
            type="button"
            onClick={clearDraft}
            className="text-amber-800 font-semibold underline hover:text-amber-950 shrink-0 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* Progress Stepper */}
      <div className="mb-10">
        <div className="flex items-center justify-between relative mb-2">
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-line -z-0" />
          <div
            className="absolute top-1/2 left-0 -translate-y-1/2 h-0.5 bg-accent-terracotta transition-all duration-300 -z-0"
            style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
          />

          {[
            { num: 1, label: "Business", icon: Building2 },
            { num: 2, label: "Contact & Auth", icon: User },
            { num: 3, label: "Sourcing", icon: Package },
            { num: 4, label: "Verification & Terms", icon: FileCheck2 },
          ].map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            const Icon = s.icon;
            return (
              <div key={s.num} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-10 h-10 rounded-xs flex items-center justify-center transition-all ${
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? "bg-accent-navy text-bg ring-4 ring-accent-navy/10"
                      : "bg-surface text-ink-muted border border-line"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`mt-2 text-[11px] uppercase tracking-wider font-semibold ${
                    isCurrent ? "text-ink" : "text-ink-muted"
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
        className="p-8 sm:p-10 rounded-xs bg-surface border border-line shadow-xs"
      >
        {/* Anti-spam Honeypot */}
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
          <div className="mb-6 p-4 rounded-xs bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 flex items-start gap-3">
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
              <h2 className="font-serif text-2xl text-ink font-medium">
                Step 1 &bull; Business Information
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                Tell us about your organization, legal identity, and preferred trade track.
              </p>
            </div>

            {/* Track Selector */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-ink mb-2">
                Preferred Partnership Track <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, track: "wholesale" }))}
                  className={`p-4 rounded-xs text-left border transition-all ${
                    formData.track === "wholesale"
                      ? "border-accent-terracotta bg-surface ring-2 ring-accent-terracotta/20"
                      : "border-line hover:border-ink/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif font-medium text-ink text-sm">Wholesale</span>
                    <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-bg text-ink border border-line">
                      Volume
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted font-light">
                    Importers, distributors, retail chains.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, track: "retail" }))}
                  className={`p-4 rounded-xs text-left border transition-all ${
                    formData.track === "retail"
                      ? "border-accent-terracotta bg-surface ring-2 ring-accent-terracotta/20"
                      : "border-line hover:border-ink/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif font-medium text-ink text-sm">Retail Boutique</span>
                    <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-bg text-ink border border-line">
                      Showrooms
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted font-light">
                    Curated rug galleries & furniture stores.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, track: "designer" }))}
                  className={`p-4 rounded-xs text-left border transition-all ${
                    formData.track === "designer"
                      ? "border-accent-terracotta bg-surface ring-2 ring-accent-terracotta/20"
                      : "border-line hover:border-ink/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif font-medium text-ink text-sm">Designer & Architect</span>
                    <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-bg text-ink border border-line">
                      Bespoke
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted font-light">
                    Interior designers, architects, rug memo loans.
                  </p>
                </button>
              </div>
            </div>

            {/* Company Legal Name & Trading Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="companyName"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Company Legal Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Atelier Noir Design LLC"
                  className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink transition-colors ${
                    errors.companyName ? "border-red-500" : "border-line"
                  }`}
                />
                {errors.companyName && <p className="text-xs text-red-500 mt-1">{errors.companyName}</p>}
              </div>

              <div>
                <label
                  htmlFor="tradingName"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Trading / Brand Name <span className="text-ink-muted font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="tradingName"
                  name="tradingName"
                  value={formData.tradingName || ""}
                  onChange={handleChange}
                  placeholder="e.g. Noir Home Gallery"
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>
            </div>

            {/* Business Classification & Registration Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="businessType"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Business Classification <span className="text-red-500">*</span>
                </label>
                <select
                  id="businessType"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink ${
                    errors.businessType ? "border-red-500" : "border-line"
                  }`}
                >
                  <option value="">Select organization classification</option>
                  {BUSINESS_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.businessType && <p className="text-xs text-red-500 mt-1">{errors.businessType}</p>}
              </div>

              <div>
                <label
                  htmlFor="registrationNumber"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Business Registration / License No. <span className="text-ink-muted font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="registrationNumber"
                  name="registrationNumber"
                  value={formData.registrationNumber || ""}
                  onChange={handleChange}
                  placeholder="e.g. Companies House / LLC No."
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>
            </div>

            {/* Tax / VAT / EIN / Resale Cert Number */}
            <div>
              <label
                htmlFor="taxId"
                className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
              >
                Tax ID / VAT / GST / EIN / Resale Certificate No. <span className="text-ink-muted font-normal">(Required for tax-exempt invoicing)</span>
              </label>
              <input
                type="text"
                id="taxId"
                name="taxId"
                value={formData.taxId || ""}
                onChange={handleChange}
                placeholder="e.g. EU VAT / US EIN / GSTIN / Resale Certificate"
                className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>

            {/* Country and City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="country"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Country / Territory <span className="text-red-500">*</span>
                </label>
                <select
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleCountryChange}
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                >
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name} ({c.dial})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  City / Headquarters <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Dubai / London / New York"
                  className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink ${
                    errors.city ? "border-red-500" : "border-line"
                  }`}
                />
                {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
              </div>
            </div>

            {/* Street Address & Postal Code */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="streetAddress"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Street Address <span className="text-ink-muted font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="streetAddress"
                  name="streetAddress"
                  value={formData.streetAddress || ""}
                  onChange={handleChange}
                  placeholder="Suite, Building, Street"
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="postalCode"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Postal / ZIP Code
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode || ""}
                  onChange={handleChange}
                  placeholder="e.g. 10001"
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>
            </div>

            {/* Website, Portfolio, Instagram */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="website"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Website URL
                </label>
                <input
                  type="url"
                  id="website"
                  name="website"
                  value={formData.website || ""}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="instagram"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Instagram Handle
                </label>
                <input
                  type="text"
                  id="instagram"
                  name="instagram"
                  value={formData.instagram || ""}
                  onChange={handleChange}
                  placeholder="@studio_name"
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="portfolioUrl"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Portfolio / Projects URL
                </label>
                <input
                  type="url"
                  id="portfolioUrl"
                  name="portfolioUrl"
                  value={formData.portfolioUrl || ""}
                  onChange={handleChange}
                  placeholder="https://behance.net/..."
                  className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
                />
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 2: CONTACT DETAILS & EMAIL OTP VERIFICATION
            ===================================================================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-ink font-medium">
                Step 2 &bull; Primary Contact &amp; Email Verification
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                Designate the account principal and verify your business email before submission.
              </p>
            </div>

            {/* Contact Name & Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contactName"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Primary Contact Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="contactName"
                  name="contactName"
                  value={formData.contactName}
                  onChange={handleChange}
                  placeholder="e.g. Elena Rostova"
                  className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink ${
                    errors.contactName ? "border-red-500" : "border-line"
                  }`}
                />
                {errors.contactName && <p className="text-xs text-red-500 mt-1">{errors.contactName}</p>}
              </div>

              <div>
                <label
                  htmlFor="contactRole"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
                >
                  Job Title / Corporate Role <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="contactRole"
                  name="contactRole"
                  value={formData.contactRole}
                  onChange={handleChange}
                  placeholder="e.g. Managing Director / Principal Designer"
                  className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink ${
                    errors.contactRole ? "border-red-500" : "border-line"
                  }`}
                />
                {errors.contactRole && <p className="text-xs text-red-500 mt-1">{errors.contactRole}</p>}
              </div>
            </div>

            {/* Business Email with Embedded Verification Code Flow */}
            <div className="p-5 rounded-xs bg-bg border border-line space-y-4">
              <div>
                <label
                  htmlFor="contactEmail"
                  className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5 flex items-center justify-between"
                >
                  <span>Business Email Address <span className="text-red-500">*</span></span>
                  {isEmailVerified && (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1 normal-case text-xs">
                      <MailCheck className="w-4 h-4" /> Verified
                    </span>
                  )}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    id="contactEmail"
                    name="contactEmail"
                    disabled={isEmailVerified}
                    value={formData.contactEmail}
                    onChange={handleChange}
                    placeholder="elena@company.com"
                    className={`flex-1 px-4 py-3 rounded-xs border bg-surface text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink disabled:opacity-75 ${
                      errors.contactEmail ? "border-red-500" : "border-line"
                    }`}
                  />
                  {!isEmailVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || !formData.contactEmail}
                      className="px-5 py-3 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-semibold whitespace-nowrap disabled:opacity-50 transition-colors"
                    >
                      {isSendingOtp ? "Sending Code..." : otpSent ? "Resend Code" : "Send Verification Code"}
                    </button>
                  )}
                  {isEmailVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEmailVerified(false);
                        setOtpSent(false);
                        setFormData((prev) => ({ ...prev, verificationToken: "" }));
                      }}
                      className="px-4 py-2 text-xs text-ink-muted hover:text-ink underline"
                    >
                      Change Email
                    </button>
                  )}
                </div>
                {errors.contactEmail && (
                  <p className="text-xs text-red-500 mt-1">{errors.contactEmail}</p>
                )}
              </div>

              {/* OTP Input block (visible once OTP is dispatched) */}
              {!isEmailVerified && otpSent && (
                <div className="p-4 rounded-xs bg-surface border border-line space-y-3">
                  <span className="text-xs font-semibold text-ink block">
                    Enter the 6-digit verification code sent to your email:
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="w-40 px-4 py-2.5 rounded-xs border border-line bg-bg font-mono font-bold text-lg tracking-widest text-center text-ink focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={isVerifyingOtp || otpInput.length !== 6}
                      className="px-6 py-2.5 rounded-xs bg-emerald-700 hover:bg-emerald-800 text-white text-xs uppercase tracking-wider font-semibold disabled:opacity-50 transition-colors"
                    >
                      {isVerifyingOtp ? "Verifying..." : "Verify Code"}
                    </button>
                  </div>
                </div>
              )}

              {otpError && <p className="text-xs text-red-500">{otpError}</p>}
              {otpSuccessMsg && <p className="text-xs text-emerald-700">{otpSuccessMsg}</p>}
            </div>

            {/* Direct Phone Number */}
            <div>
              <label
                htmlFor="contactPhone"
                className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
              >
                Direct Phone / WhatsApp with Country Dial Code <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="+1 555 123 4567 or +971 50 123 4567"
                className={`w-full px-4 py-3 rounded-xs border bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink ${
                  errors.contactPhone ? "border-red-500" : "border-line"
                }`}
              />
              {errors.contactPhone && <p className="text-xs text-red-500 mt-1">{errors.contactPhone}</p>}
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 3: SOURCING PROFILE & VOLUME
            ===================================================================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-ink font-medium">
                Step 3 &bull; Sourcing Profile &amp; Volume
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                Help us align loom capacity, yarn dyeing schedules, and sample swatches to your demands.
              </p>
            </div>

            {/* Categories of Interest */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-ink mb-2">
                Weaving Crafts of Interest <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CATEGORY_OPTIONS.map((cat) => {
                  const isChecked = formData.categoriesOfInterest?.includes(cat);
                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => handleArrayToggle("categoriesOfInterest", cat)}
                      className={`p-3 rounded-xs text-left text-xs border transition-all flex items-start gap-2.5 ${
                        isChecked
                          ? "border-accent-terracotta bg-surface font-medium text-ink"
                          : "border-line text-ink-muted hover:border-ink/40"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-xs shrink-0 mt-0.5 border flex items-center justify-center ${
                          isChecked ? "bg-accent-terracotta border-accent-terracotta text-white" : "border-line"
                        }`}
                      >
                        {isChecked && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
              {errors.categoriesOfInterest && (
                <p className="text-xs text-red-500 mt-1.5">{errors.categoriesOfInterest}</p>
              )}
            </div>

            {/* Estimated Annual Volume */}
            <div>
              <label
                htmlFor="estimatedVolume"
                className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
              >
                Projected Annual Procurement Volume <span className="text-red-500">*</span>
              </label>
              <select
                id="estimatedVolume"
                name="estimatedVolume"
                value={formData.estimatedVolume}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
              >
                {VOLUME_OPTIONS.map((vol) => (
                  <option key={vol} value={vol}>
                    {vol}
                  </option>
                ))}
              </select>
            </div>

            {/* Aesthetic Styles */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-ink mb-2">
                Preferred Aesthetic Styles <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STYLE_OPTIONS.map((style) => {
                  const isChecked = formData.preferredStyles?.includes(style);
                  return (
                    <button
                      type="button"
                      key={style}
                      onClick={() => handleArrayToggle("preferredStyles", style)}
                      className={`p-3 rounded-xs text-left text-xs border transition-all flex items-start gap-2.5 ${
                        isChecked
                          ? "border-accent-terracotta bg-surface font-medium text-ink"
                          : "border-line text-ink-muted hover:border-ink/40"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-xs shrink-0 mt-0.5 border flex items-center justify-center ${
                          isChecked ? "bg-accent-terracotta border-accent-terracotta text-white" : "border-line"
                        }`}
                      >
                        {isChecked && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                      <span>{style}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Weaving Needs Checkbox */}
            <div className="p-4 rounded-xs bg-bg border border-line flex items-start gap-3">
              <input
                type="checkbox"
                id="customNeeds"
                name="customNeeds"
                checked={formData.customNeeds || false}
                onChange={handleChange}
                className="mt-0.5 w-4 h-4 rounded-xs border-line text-accent-navy focus:ring-0 cursor-pointer"
              />
              <label htmlFor="customNeeds" className="text-xs text-ink leading-relaxed cursor-pointer">
                <strong>We require bespoke OEM / Private Label capabilities</strong> (e.g. customized dimensions, custom Pantone dye matching, custom brand tags, and bespoke packaging).
              </label>
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 4: DOCUMENT UPLOAD, REVIEW & LEGAL TERMS
            ===================================================================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-ink font-medium">
                {isDesignerWithLink
                  ? "Step 4 \u2022 Design Verification & Trade Terms"
                  : "Step 4 \u2022 Verification Documents & Trade Terms"}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                {isDesignerWithLink
                  ? "Verification documents are optional for interior designers with an active portfolio, website, or Instagram profile. You may attach sample project documentation or proceed directly to accept terms."
                  : "Upload credential documents for expedited review and accept our trade terms."}
              </p>
            </div>

            {/* Document Upload Box */}
            <div className="p-5 rounded-xs bg-bg border border-line space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs uppercase tracking-wider font-semibold text-ink flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-accent-terracotta" />
                    <span>
                      {isDesignerWithLink
                        ? "Upload Business Documents (Optional for Designers)"
                        : "Upload Business Documents"}
                    </span>
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {isDesignerWithLink
                      ? "Attach Certificate of Incorporation, Tax ID, Resale Certificate, or Trade License, or skip if you provided design links in Step 1."
                      : "Attach Certificate of Incorporation, VAT/Tax ID, Resale Certificate, or Trade License. (PDF, JPG, PNG up to 10MB)"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value as any)}
                  className="px-3 py-2.5 rounded-xs border border-line bg-surface text-ink text-xs focus:outline-none"
                >
                  <option value="BUSINESS_REGISTRATION">Certificate of Incorporation / Registration</option>
                  <option value="TAX_CERTIFICATE">VAT / GST / EIN Tax Certificate</option>
                  <option value="RESALE_CERTIFICATE">Resale Certificate (Tax Exempt)</option>
                  <option value="TRADE_LICENSE">Commercial Trade License</option>
                  <option value="PORTFOLIO">Design Portfolio / Lookbook</option>
                  <option value="OTHER">Other Credential Document</option>
                </select>

                <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingDoc ? "Uploading..." : "Select File"}</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    disabled={isUploadingDoc}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Uploaded Documents List */}
              {formData.documents && formData.documents.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-line">
                  {formData.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xs bg-surface border border-line flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-accent-terracotta shrink-0" />
                        <span className="font-medium text-ink truncate">{doc.fileName}</span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-bg text-ink-muted">
                          {doc.documentType.replace(/_/g, " ")}
                        </span>
                        <span className="text-[10px] text-ink-muted">
                          ({(doc.fileSize / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(idx)}
                        className="text-ink-muted hover:text-red-600 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Application Summary Box */}
            <div className="p-5 rounded-xs bg-bg border border-line text-xs space-y-2">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-muted block pb-1 border-b border-line">
                Summary Review
              </span>
              <div className="flex justify-between items-center py-1 border-b border-line">
                <span className="text-ink-muted">Company:</span>
                <span className="font-medium text-ink">{formData.companyName} ({formData.track.toUpperCase()})</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-line">
                <span className="text-ink-muted">Headquarters:</span>
                <span className="font-medium text-ink">{formData.city}, {formData.country}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-line">
                <span className="text-ink-muted">Primary Contact:</span>
                <span className="font-medium text-ink">{formData.contactName} ({formData.contactRole})</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-line">
                <span className="text-ink-muted">Verified Email:</span>
                <span className="font-medium text-ink">{formData.contactEmail}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-ink-muted">Attached Documents:</span>
                <span className="font-medium text-ink">{formData.documents?.length || 0} file(s) attached</span>
              </div>
            </div>

            {/* Additional Project Notes */}
            <div>
              <label
                htmlFor="notes"
                className="block text-xs uppercase tracking-wider font-semibold text-ink mb-1.5"
              >
                Additional Project Requirements or Notes <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes || ""}
                onChange={handleChange}
                placeholder="Share any upcoming projects, specific loom questions, or custom delivery requirements..."
                className="w-full px-4 py-3 rounded-xs border border-line bg-bg text-ink text-sm focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>

            {/* Legal Terms & Consent Checkboxes */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="acceptTradeTerms"
                  name="acceptTradeTerms"
                  checked={formData.acceptTradeTerms}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded-xs border-line text-accent-navy focus:ring-0 cursor-pointer"
                />
                <label htmlFor="acceptTradeTerms" className="text-xs text-ink leading-relaxed cursor-pointer">
                  I accept the <strong>Knotiq Rugs Commercial Trade Agreement</strong> and confirm that all trade pricing, discounts, and specification sheets remain confidential to our organization.
                </label>
              </div>
              {errors.acceptTradeTerms && (
                <p className="text-xs text-red-500 pl-7">{errors.acceptTradeTerms}</p>
              )}

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="acceptPrivacyPolicy"
                  name="acceptPrivacyPolicy"
                  checked={formData.acceptPrivacyPolicy}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded-xs border-line text-accent-navy focus:ring-0 cursor-pointer"
                />
                <label htmlFor="acceptPrivacyPolicy" className="text-xs text-ink leading-relaxed cursor-pointer">
                  I consent to the collection and private verification of our company details in accordance with the <strong>Knotiq Privacy Policy</strong>.
                </label>
              </div>
              {errors.acceptPrivacyPolicy && (
                <p className="text-xs text-red-500 pl-7">{errors.acceptPrivacyPolicy}</p>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            WIZARD CONTROLS (BACK & NEXT / SUBMIT)
            ===================================================================== */}
        <div className="mt-8 pt-6 border-t border-line flex items-center justify-between gap-4">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xs border border-line text-ink text-xs font-semibold uppercase tracking-wider hover:border-ink transition-colors disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <Link
              href="/trade"
              className="text-xs font-medium text-ink-muted hover:text-ink transition-colors"
            >
              Cancel
            </Link>
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xs bg-accent-navy text-bg text-xs font-semibold uppercase tracking-wider hover:bg-accent-navy-hover transition-colors shadow-xs"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting || !formData.acceptTradeTerms || !formData.acceptPrivacyPolicy}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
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
