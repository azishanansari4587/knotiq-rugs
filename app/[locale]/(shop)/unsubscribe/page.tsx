"use client";

import React, { Suspense, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, MailX, Clock, SlidersHorizontal, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { unsubscribeAction } from "@/actions/newsletter";

const REASONS = [
  { id: "too_frequent", label: "Too many emails — would prefer fewer updates" },
  { id: "not_in_market", label: "I am no longer furnishing or shopping for rugs" },
  { id: "content_not_relevant", label: "The styling and lookbooks are no longer relevant to me" },
  { id: "did_not_signup", label: "I did not knowingly subscribe to this list" },
  { id: "other", label: "Other / Prefer not to say" },
];

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const emailParam = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [selectedReason, setSelectedReason] = useState("");
  const [customFeedback, setCustomFeedback] = useState("");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = selectedReason === "other" && customFeedback.trim()
      ? `Other: ${customFeedback.trim()}`
      : selectedReason || "Direct Unsubscribe";

    const formData = new FormData();
    if (token) formData.append("token", token);
    if (email) formData.append("email", email);
    formData.append("reason", finalReason);

    startTransition(async () => {
      const res = await unsubscribeAction(formData);
      setResult(res);
    });
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl p-6 sm:p-10 border border-[#E2D9CB] shadow-sm max-w-xl mx-auto text-[#1F1B16]">
      {result?.success ? (
        <div className="text-center py-6 space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#EBF4EE] text-[#2C6E49] flex items-center justify-center mx-auto mb-2 border border-[#C5E0D0]">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1F1B16]">
              You Have Been Unsubscribed
            </h2>
            <p className="text-[#5F574D] text-sm max-w-md mx-auto leading-relaxed">
              {email ? (
                <>
                  <strong className="text-[#1F1B16] font-medium">{email}</strong> has been removed from our marketing dispatches, seasonal lookbooks, and private previews.
                </>
              ) : (
                "Your email has been removed from our marketing dispatches, seasonal lookbooks, and private previews."
              )}
            </p>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E2D9CB] rounded-xl p-4 text-xs text-[#5F574D] text-left space-y-2">
            <div className="flex items-center gap-2 font-medium text-[#1F1B16]">
              <ShieldCheck className="w-4 h-4 text-[#A88A4E]" />
              <span>Critical Order Communications Unaffected</span>
            </div>
            <p className="leading-relaxed">
              If you have an ongoing bespoke rug commission, room preview, or standard order with Knotiq Rugs, you will continue to receive transactional order confirmations, tracking numbers, and loom updates.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1B2A41] text-white py-3 px-6 rounded-md text-xs font-medium uppercase tracking-wider hover:bg-[#111C2E] transition-colors"
            >
              Return to Knotiq Rugs
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            {token && (
              <Link
                href={`/newsletter/preferences?token=${token}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#E2D9CB] text-[#1F1B16] py-3 px-6 rounded-md text-xs font-medium uppercase tracking-wider hover:bg-[#FAF7F2] transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#A88A4E]" />
                Manage Preferences
              </Link>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center space-y-2 mb-4">
            <div className="w-12 h-12 rounded-full bg-[#FAF7F2] text-[#5F574D] flex items-center justify-center mx-auto mb-3 border border-[#E2D9CB]">
              <MailX className="w-6 h-6 text-[#A88A4E]" />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1F1B16]">
              Unsubscribe from Knotiq Rugs
            </h2>
            <p className="text-xs sm:text-sm text-[#5F574D] leading-relaxed max-w-md mx-auto">
              We respect your inbox. You may opt out instantly below, or choose to receive fewer emails without missing curated collection launches.
            </p>
          </div>

          {result && !result.success && (
            <div className="p-3 bg-[#FDF2F2] border border-[#F8D7DA] text-[#902A2A] text-xs rounded-md">
              {result.message}
            </div>
          )}

          {/* Email input if not already locked by token */}
          <div>
            <label htmlFor="unsub-email" className="block text-xs font-medium uppercase tracking-wider text-[#5F574D] mb-1.5">
              Confirm Your Email Address
            </label>
            <input
              id="unsub-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="curator@atelier.com"
              className="w-full rounded-md border border-[#E2D9CB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1B2A41] bg-[#FAF7F2] text-[#1F1B16]"
            />
          </div>

          {/* Reason options */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#5F574D] mb-2">
              Help us improve (Optional)
            </label>
            <div className="space-y-2">
              {REASONS.map((reason) => (
                <label
                  key={reason.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                    selectedReason === reason.id
                      ? "border-[#1B2A41] bg-[#FAF7F2] text-[#1F1B16]"
                      : "border-[#E2D9CB] bg-white text-[#5F574D] hover:border-[#C4B9A7]"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason.id}
                    checked={selectedReason === reason.id}
                    onChange={() => setSelectedReason(reason.id)}
                    className="mt-0.5 accent-[#1B2A41]"
                  />
                  <span>{reason.label}</span>
                </label>
              ))}
            </div>

            {selectedReason === "other" && (
              <div className="mt-3">
                <textarea
                  value={customFeedback}
                  onChange={(e) => setCustomFeedback(e.target.value)}
                  placeholder="Tell us what we can do better..."
                  rows={2}
                  maxLength={255}
                  className="w-full rounded-md border border-[#E2D9CB] p-2.5 text-xs text-[#1F1B16] bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
                />
              </div>
            )}
          </div>

          {/* Alternative offer: Preferences */}
          {token && (
            <div className="bg-[#FAF7F2] border border-[#E2D9CB] rounded-xl p-4 text-xs text-[#5F574D] flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#A88A4E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-medium text-[#1F1B16] block">Prefer fewer communications?</span>
                <p>
                  Instead of unsubscribing entirely, you can pause for 30 or 60 days, or switch to monthly digest updates.
                </p>
                <Link
                  href={`/newsletter/preferences?token=${token}`}
                  className="inline-flex items-center gap-1.5 text-[#1B2A41] font-semibold underline mt-1 hover:text-[#111C2E]"
                >
                  Manage update cadence <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isPending || (!email && !token)}
            className="w-full min-h-11 bg-[#1B2A41] text-white py-3 px-6 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-[#111C2E] transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating Suppression List...
              </>
            ) : (
              "Confirm Unsubscribe"
            )}
          </button>

          <p className="text-center text-xs text-[#5F574D]">
            Changed your mind?{" "}
            <Link href="/" className="text-[#1B2A41] font-semibold underline">
              Return to Knotiq Rugs
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] pt-32 sm:pt-40 pb-24 px-4 sm:px-6 lg:px-8 text-[#1F1B16]">
      <div className="max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A88A4E] block mb-2">
            Subscription Governance
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#1F1B16]">
            Manage Email Subscriptions
          </h1>
        </header>

        <Suspense fallback={<div className="text-center py-12 text-[#5F574D] text-xs">Loading preference details...</div>}>
          <UnsubscribeContent />
        </Suspense>
      </div>
    </main>
  );
}
