"use client";

import React, { useState } from "react";
import { submitWholesaleLead, WholesaleLeadFormData } from "@/actions/wholesale-lead";
import { Send, CheckCircle2, AlertCircle, Building2, Globe, Mail, Phone, User, Package } from "lucide-react";

export default function WholesaleInquiryForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<WholesaleLeadFormData>({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    country: "",
    businessType: "Interior Design Studio",
    productInterest: "Hand-Knotted Wool & Silk",
    estimatedQty: "Sample Trial (1-5 rugs)",
    targetMarkets: "",
    message: "",
    honeypot: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await submitWholesaleLead(formData);
      if (res.success) {
        setSuccess(res.message);
        setFormData({
          companyName: "",
          contactName: "",
          email: "",
          phone: "",
          country: "",
          businessType: "Interior Design Studio",
          productInterest: "Hand-Knotted Wool & Silk",
          estimatedQty: "Sample Trial (1-5 rugs)",
          targetMarkets: "",
          message: "",
          honeypot: "",
        });
      } else {
        setError(res.message || "Failed to submit inquiry. Please review your details.");
      }
    } catch (err: any) {
      setError("A network error occurred. Please try again or email trade@knotiqrugs.com directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface border border-line rounded-xs p-6 sm:p-10 shadow-xs">
      <div className="border-b border-line pb-6 mb-8">
        <span className="text-eyebrow text-accent-terracotta block mb-1">
          Direct Loom Factory Inquiry
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
          Request Wholesale Pricing &amp; Specifications
        </h3>
        <p className="text-sm text-ink-muted mt-2 font-light leading-relaxed">
          Submit your commercial inquiry directly to our Bhadohi export atelier. We provide volume tier pricing, weave specifications, and sample strike-off schedules within 24 business hours.
        </p>
      </div>

      {success ? (
        <div className="p-6 bg-accent-sage/15 border border-accent-sage/40 rounded-xs text-ink space-y-3">
          <div className="flex items-center gap-2.5 text-accent-sage font-medium">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>Inquiry Received Successfully</span>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed font-light">
            {success}
          </p>
          <div className="pt-2 text-xs text-ink-muted/80">
            A confirmation email has been dispatched to your inbox. You may also contact our export desk directly at{" "}
            <a href="mailto:trade@knotiqrugs.com" className="underline hover:text-ink">
              trade@knotiqrugs.com
            </a>
            .
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-accent-terracotta/10 border border-accent-terracotta/30 rounded-xs flex items-start gap-3 text-sm text-accent-terracotta">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Honeypot field (hidden from real users, traps bots) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="hp_field">Do not fill this</label>
            <input
              type="text"
              id="hp_field"
              name="honeypot"
              value={formData.honeypot}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* Row 1: Company & Contact Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Company / Studio Name <span className="text-accent-terracotta">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <input
                  type="text"
                  name="companyName"
                  required
                  placeholder="e.g. Studio Arch Interiors"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Contact Person Name <span className="text-accent-terracotta">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <input
                  type="text"
                  name="contactName"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={formData.contactName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Business Email <span className="text-accent-terracotta">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Phone / WhatsApp (With Country Code)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Country & Business Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Country / Primary Delivery Location <span className="text-accent-terracotta">*</span>
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <input
                  type="text"
                  name="country"
                  required
                  placeholder="e.g. United States, UAE, United Kingdom"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Business Type <span className="text-accent-terracotta">*</span>
              </label>
              <select
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
              >
                <option value="Interior Design Studio">Interior Design Studio</option>
                <option value="Retail Rug Showroom / Boutique">Retail Rug Showroom / Boutique</option>
                <option value="Hotel / Hospitality Group">Hotel / Hospitality Group</option>
                <option value="Floor Covering Distributor">Floor Covering Distributor</option>
                <option value="Architecture & Planning Firm">Architecture &amp; Planning Firm</option>
                <option value="E-commerce Home Decor Brand">E-commerce Home Decor Brand</option>
                <option value="Corporate / Procurement Agency">Corporate / Procurement Agency</option>
                <option value="Other Commercial Buyer">Other Commercial Buyer</option>
              </select>
            </div>
          </div>

          {/* Row 4: Product Interest & Quantities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Primary Product Focus
              </label>
              <div className="relative">
                <Package className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/60" />
                <select
                  name="productInterest"
                  value={formData.productInterest}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
                >
                  <option value="Hand-Knotted Wool & Silk">Hand-Knotted Wool &amp; Silk (Master Heirloom)</option>
                  <option value="Hand-Tufted Bespoke">Hand-Tufted Bespoke (Architectural Luxury)</option>
                  <option value="Handloom & Flat-Weave Dhurries">Handloom &amp; Flat-Weave Dhurries</option>
                  <option value="Custom Project Commission">Custom Project Commission (Hospitality/Contract)</option>
                  <option value="Private Label OEM Collection">Private Label OEM Collection (Branded)</option>
                  <option value="Full Catalog Line">Full Catalog Line</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
                Estimated Volume / Project Scope
              </label>
              <select
                name="estimatedQty"
                value={formData.estimatedQty}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
              >
                <option value="Sample Trial (1-5 rugs)">Sample Trial / Strike-Off (1–5 rugs)</option>
                <option value="Small Batch (10-30 rugs)">Small Batch (10–30 rugs)</option>
                <option value="Project Order (30-100 rugs)">Commercial Project (30–100 rugs)</option>
                <option value="Container / High Volume (100+ rugs)">Container / High Volume (100+ rugs)</option>
                <option value="Continuous Supply Partnership">Continuous Supply Partnership</option>
              </select>
            </div>
          </div>

          {/* Row 5: Target Markets */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
              Target Markets / Retail Distribution Zones
            </label>
            <input
              type="text"
              name="targetMarkets"
              placeholder="e.g. North America, GCC / UAE, Western Europe"
              value={formData.targetMarkets}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors"
            />
          </div>

          {/* Row 6: Detailed Message / Scope */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2 font-medium">
              Specifications, Required Knot Counts, or Custom Sizes <span className="text-accent-terracotta">*</span>
            </label>
            <textarea
              name="message"
              required
              rows={4}
              placeholder="Please detail your timeline, desired fibers (e.g. 100% NZ Wool, Mulberry Silk), knot density preferences (KPSI), target delivery dates, or specific custom sizes."
              value={formData.message}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-bg border border-line rounded-xs text-ink text-sm focus:outline-hidden focus:border-accent-terracotta transition-colors resize-y"
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 font-medium rounded-xs"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                  <span>Submitting Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Wholesale Inquiry</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-ink-muted mt-3 font-light">
              Your details are confidential and used solely for export communications. We never share trade specifications with third parties.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

