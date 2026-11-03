"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Loader2, ShieldCheck, Building2 } from "lucide-react";
import { submitContactForm } from "@/actions/contact";

export default function TradeBriefForm() {
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [role, setRole] = useState("Interior Designer / Studio");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [taxId, setTaxId] = useState("");
  const [productInterest, setProductInterest] = useState("Hand-Knotted & Bespoke");
  const [annualVolume, setAnnualVolume] = useState("5–20 rugs / year");
  const [targetDelivery, setTargetDelivery] = useState("Within 8–12 weeks");
  const [projectBrief, setProjectBrief] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] || "Trade";
    const lastName = nameParts.slice(1).join(" ") || "Partner";

    const formattedMessage = `
[TRADE & ARCHITECTURAL BRIEF]
Company: ${company}
Website/Portfolio: ${website || "N/A"}
Role: ${role}
Tax / VAT / GST / License ID: ${taxId || "Pending Verification"}
Product Interest: ${productInterest}
Estimated Annual Volume: ${annualVolume}
Target Delivery Window: ${targetDelivery}
Location: ${city ? `${city}, ` : ""}${country}

Project Scope & Requirements:
${projectBrief || "Trade catalog and capability line sheet requested."}
    `.trim();

    try {
      const res = await submitContactForm({
        firstName,
        lastName,
        email,
        companyName: company,
        phone,
        inquiryType: "Trade Capability Brief",
        country,
        city: city || country,
        state: country,
        message: formattedMessage,
        hearAboutUs: "Company Profile Page",
      });

      if (res.success) {
        setIsSuccess(true);
      } else {
        setErrorMessage(res.message || "Failed to submit trade brief. Please try again.");
      }
    } catch {
      setErrorMessage("Network error. Please try again or connect via WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-surface-raised border border-line p-8 sm:p-12 rounded-xs text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-accent-navy text-white flex items-center justify-center mx-auto">
          <Check className="w-6 h-6" />
        </div>
        <h3 className="font-serif text-2xl text-ink font-medium">
          Trade Brief Received
        </h3>
        <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
          Thank you for registering your studio with Knotiq Rugs. Our Dubai trade desk and Bhadohi loom directors review trade briefs within 24 hours. A confirmation has been dispatched to <strong>{email}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setIsSuccess(false);
            setCompany("");
            setWebsite("");
            setFullName("");
            setEmail("");
            setPhone("");
            setTaxId("");
            setProjectBrief("");
          }}
          className="inline-flex items-center justify-center h-11 px-6 border border-line text-xs font-semibold uppercase tracking-wider text-ink hover:bg-surface rounded-xs transition-colors mt-2"
        >
          Submit Another Brief
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface-raised border border-line p-6 sm:p-10 rounded-xs space-y-6 text-left">
      <div>
        <span className="text-[11px] uppercase tracking-widest text-accent-terracotta font-semibold block mb-1">
          Direct Trade Application
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
          Submit A Trade &amp; Capability Brief
        </h3>
        <p className="text-xs sm:text-sm text-ink-muted font-light mt-1">
          Registered architects, interior design studios, and hospitality specifiers receive tiered trade pricing, free swatch allocations, and dedicated loom schedules.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" aria-live="assertive" className="p-3.5 bg-red-50 border border-red-200 text-red-900 text-xs rounded-xs">
          {errorMessage}
        </div>
      )}

      {/* Studio & Role */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="trade-company" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Company / Studio Name <span className="text-accent-terracotta">*</span>
          </label>
          <input
            id="trade-company"
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Bennett Architecture & Interiors"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>

        <div>
          <label htmlFor="trade-website" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Website or Portfolio URL
          </label>
          <input
            id="trade-website"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://studio.com or Instagram"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>
      </div>

      {/* Role & Tax ID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="trade-role" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Professional Discipline / Role <span className="text-accent-terracotta">*</span>
          </label>
          <select
            id="trade-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors cursor-pointer"
          >
            <option value="Interior Designer / Studio">Interior Designer / Studio</option>
            <option value="Architect / Architectural Firm">Architect / Architectural Firm</option>
            <option value="Hospitality Specifier / Procurement">Hospitality Specifier / Procurement</option>
            <option value="Luxury Home Retailer / Gallery">Luxury Home Retailer / Gallery</option>
            <option value="Real Estate Developer">Real Estate Developer</option>
          </select>
        </div>

        <div>
          <label htmlFor="trade-tax-id" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Tax ID / VAT / GST / Trade License Number
          </label>
          <input
            id="trade-tax-id"
            type="text"
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            placeholder="For wholesale invoice exemption"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>
      </div>

      {/* Contact Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="trade-name" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Contact Person Full Name <span className="text-accent-terracotta">*</span>
          </label>
          <input
            id="trade-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Lady Sarah Bennett"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>

        <div>
          <label htmlFor="trade-email" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Business Email <span className="text-accent-terracotta">*</span>
          </label>
          <input
            id="trade-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="sarah@studio.com"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>
      </div>

      {/* Phone & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="trade-phone" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Phone / WhatsApp <span className="text-accent-terracotta">*</span>
          </label>
          <input
            id="trade-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+971 54 482 9117"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>

        <div>
          <label htmlFor="trade-country" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Country <span className="text-accent-terracotta">*</span>
          </label>
          <input
            id="trade-country"
            type="text"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="e.g. UAE, USA, UK"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>

        <div>
          <label htmlFor="trade-city" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            City / Territory
          </label>
          <input
            id="trade-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Dubai, London"
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors"
          />
        </div>
      </div>

      {/* Volume & Product Interest */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="trade-product-interest" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Product Interest
          </label>
          <select
            id="trade-product-interest"
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors cursor-pointer"
          >
            <option value="Hand-Knotted & Bespoke">Hand-Knotted &amp; Bespoke</option>
            <option value="Hand-Tufted Plush">Hand-Tufted Plush</option>
            <option value="Flat-Weave & Dhurries">Flat-Weave &amp; Dhurries</option>
            <option value="Hand-Loom Minimalist">Hand-Loom Minimalist</option>
            <option value="Contract & Volume Power-Loom">Contract &amp; Volume Power-Loom</option>
            <option value="Complete Atelier Portfolio">Complete Atelier Portfolio</option>
          </select>
        </div>

        <div>
          <label htmlFor="trade-volume" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Estimated Annual Volume
          </label>
          <select
            id="trade-volume"
            value={annualVolume}
            onChange={(e) => setAnnualVolume(e.target.value)}
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors cursor-pointer"
          >
            <option value="1–5 rugs / year">1–5 rugs / year</option>
            <option value="5–20 rugs / year">5–20 rugs / year</option>
            <option value="20–50 rugs / year">20–50 rugs / year</option>
            <option value="50+ rugs / year (Container Volume)">50+ rugs / year (Container Volume)</option>
          </select>
        </div>

        <div>
          <label htmlFor="trade-delivery" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
            Target Delivery Window
          </label>
          <select
            id="trade-delivery"
            value={targetDelivery}
            onChange={(e) => setTargetDelivery(e.target.value)}
            className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors cursor-pointer"
          >
            <option value="Immediate Project (In-Stock / Priority)">Immediate Project (In-Stock / Priority)</option>
            <option value="Within 8–12 weeks">Within 8–12 weeks</option>
            <option value="Within 3–6 months">Within 3–6 months</option>
            <option value="Speculative / Future Catalog Review">Speculative / Future Catalog Review</option>
          </select>
        </div>
      </div>

      {/* Brief / Scope */}
      <div>
        <label htmlFor="trade-brief" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
          Project Scope, Target Sizes, or Specific Collection Needs
        </label>
        <textarea
          id="trade-brief"
          rows={3}
          value={projectBrief}
          onChange={(e) => setProjectBrief(e.target.value)}
          placeholder="e.g. Specifying carpets for a 6-villa coastal project in Dubai. Require yarn strike-offs and custom 10x14ft dimensions."
          className="w-full p-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors resize-y"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer shadow-sm disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting Trade Brief...</span>
            </>
          ) : (
            <>
              <span>Submit Trade Brief To Concierge Desk</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 pt-1 text-[11px] text-ink-muted">
        <ShieldCheck className="w-4 h-4 text-accent-navy shrink-0" />
        <span>Direct manufacturer terms. Non-disclosure protected. Zero third-party markups.</span>
      </div>
    </form>
  );
}
