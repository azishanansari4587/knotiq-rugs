"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailCheck, MailX, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnsubscribed, setIsUnsubscribed] = useState(false);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate unsubscription
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSubmitting(false);
    setIsUnsubscribed(true);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xs max-w-xl mx-auto text-stone-900">
      {isUnsubscribed ? (
        <div className="text-center py-8 space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            You Have Been Unsubscribed
          </h2>
          <p className="text-stone-600 text-sm max-w-md mx-auto leading-relaxed">
            <strong>{email}</strong> has been successfully removed from our newsletter, seasonal catalog dispatches, and promotional invitations.
          </p>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Please note: If you have an active custom rug order in production, you will still receive critical order status and delivery courier tracking notifications.
          </p>
          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-stone-900 text-white py-2.5 px-6 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors"
            >
              Return to Knotiq Rugs
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleUnsubscribe} className="space-y-6">
          <div className="text-center space-y-2 mb-6">
            <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-700 flex items-center justify-center mx-auto mb-3">
              <MailX className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-stone-900">
              Unsubscribe from Knotiq Rugs
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
              We are sorry to see you go. Confirm your email address below to stop receiving marketing emails and atelier lookbooks.
            </p>
          </div>

          <div>
            <label htmlFor="unsub-email" className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Email Address
            </label>
            <input
              id="unsub-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50/50"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !email}
            className="w-full min-h-11 bg-stone-900 text-white py-3 px-6 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating Preferences...
              </>
            ) : (
              "Confirm Unsubscribe"
            )}
          </button>

          <p className="text-center text-xs text-stone-500">
            Changed your mind?{" "}
            <Link href="/" className="text-stone-900 font-semibold underline">
              Keep receiving updates
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <main className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-2">
            Email Subscription Preferences
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight">
            Manage Email Preferences
          </h1>
        </header>

        <Suspense fallback={<div className="text-center py-12 text-stone-400">Loading...</div>}>
          <UnsubscribeContent />
        </Suspense>
      </div>
    </main>
  );
}
