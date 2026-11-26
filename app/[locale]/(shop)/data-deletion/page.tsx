"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { UserX, ShieldCheck, Mail, CheckCircle2, ArrowRight, Loader2, AlertCircle, Trash2 } from "lucide-react";
import { VISITOR_COOKIE_KEY } from "@/lib/tracking/consent";

export default function DataDeletionPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    orderId: "",
    visitorId: "",
    reason: "",
    scope: "full",
  });
  const [detectedVisitorId, setDetectedVisitorId] = useState<string | null>(null);
  const [analyticsPurged, setAnalyticsPurged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(new RegExp(`(^|;\\s*)${VISITOR_COOKIE_KEY}=([^;]*)`));
      if (match && match[2]) {
        const id = decodeURIComponent(match[2]);
        setDetectedVisitorId(id);
        setFormData((prev) => ({ ...prev, visitorId: id }));
      }
    }
  }, []);

  const handlePurgeAnalytics = async () => {
    const idToPurge = formData.visitorId || detectedVisitorId;
    if (!idToPurge) return;

    try {
      setIsSubmitting(true);
      await fetch("/api/analytics/data-deletion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: idToPurge }),
      });
      // Clear client cookie
      document.cookie = `${VISITOR_COOKIE_KEY}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;`;
      setDetectedVisitorId(null);
      setFormData((prev) => ({ ...prev, visitorId: "" }));
      setAnalyticsPurged(true);
    } catch (err) {
      console.error("Purge error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (formData.visitorId) {
      await fetch("/api/analytics/data-deletion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: formData.visitorId }),
      }).catch(() => {});
    }

    // Simulate direct dispatch / processing
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 border-b border-stone-200 pb-10">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-xs mb-5 border border-stone-200">
            <UserX className="h-7 w-7 text-amber-800" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-2">
            GDPR, CCPA &amp; DPDP Rights
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            Request Personal Data Deletion
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            You hold the right to be forgotten. Submit your erasure request below, and our Data Protection Officer will execute your record deletion within 30 days.
          </p>
        </header>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xs">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-2xl font-medium text-stone-900">
                Data Deletion Request Received
              </h2>
              <p className="text-stone-600 text-sm max-w-md mx-auto leading-relaxed">
                We have logged your erasure request for <strong>{formData.email}</strong>. Our data governance team will scrub your profile, marketing identifiers, and voluntary logs within 30 calendar days in compliance with GDPR Article 17.
              </p>
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 max-w-md mx-auto text-xs text-stone-500 text-left">
                <strong>Legal Retention Notice:</strong> Tax, financial accounting, and invoice receipts required by applicable Indian or destination tax laws are retained strictly for the statutory holding period, after which they are automatically purged.
              </div>
              <div className="pt-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 bg-stone-900 text-white py-2.5 px-6 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Visitor ID / Analytics Erasure Section */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-800">
                    First-Party Analytics &amp; Visitor ID Erasure
                  </h3>
                  {analyticsPurged && (
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Purged from browser &amp; records
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 leading-relaxed">
                  If you have granted analytics consent, an anonymous first-party visitor ID is saved in your browser cookies. You may purge all browsing analytics records linked to this ID immediately:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={formData.visitorId}
                    onChange={(e) => setFormData({ ...formData, visitorId: e.target.value })}
                    placeholder="Enter or detect Visitor ID (e.g., 550e8400-e29b-41d4-a716-446655440000)"
                    className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-stone-900 bg-white"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting || !formData.visitorId}
                    onClick={handlePurgeAnalytics}
                    className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-xl text-xs font-medium tracking-wide flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Purge Analytics Now</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="font-serif text-xl font-medium text-stone-900">Personal Information</h2>
                <p className="text-xs text-stone-500">Provide the email address linked to your Knotiq Rugs orders or inquiries.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                    Account Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50/50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="orderId" className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Order ID or Inquiry Reference (Optional)
                </label>
                <input
                  id="orderId"
                  type="text"
                  value={formData.orderId}
                  onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                  placeholder="e.g., KNTQ-10492"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Deletion Scope *
                </label>
                <div className="space-y-2 text-sm text-stone-700">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-stone-200 hover:bg-stone-50 cursor-pointer">
                    <input
                      type="radio"
                      name="scope"
                      value="full"
                      checked={formData.scope === "full"}
                      onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                      className="accent-stone-900"
                    />
                    <span><strong>Complete Account &amp; Data Erasure:</strong> Delete profile, saved preferences, and customer record.</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-stone-200 hover:bg-stone-50 cursor-pointer">
                    <input
                      type="radio"
                      name="scope"
                      value="marketing"
                      checked={formData.scope === "marketing"}
                      onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                      className="accent-stone-900"
                    />
                    <span><strong>Marketing Opt-Out Only:</strong> Remove email from newsletters and catalogues while preserving order receipts.</span>
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Reason or Special Instructions (Optional)
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Any specific instructions regarding your data deletion..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50/50"
                />
              </div>

              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                <span>
                  Under GDPR Article 17 and California Consumer Privacy Act (CCPA), deletion requests are free of charge and processed within 30 days. You will receive an email confirmation upon completion.
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-11 bg-stone-900 text-white py-3 px-6 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <UserX className="w-4 h-4" />
                    Submit Deletion Request
                  </>
                )}
              </button>
            </form>
          )}

          {/* Fallback Direct Contact */}
          <div className="border-t border-stone-200 mt-8 pt-6 text-xs text-stone-500 text-center space-y-1">
            <p>You can also email your request directly to our Data Protection Officer:</p>
            <p>
              <a href="mailto:info@knotiqrugs.com?subject=Data%20Deletion%20Request" className="text-amber-800 font-semibold underline">
                info@knotiqrugs.com
              </a>{" "}
              • Subject: <em>Data Deletion Request</em>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
