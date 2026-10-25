"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { ShieldCheck, X, SlidersHorizontal, Check, Info } from "lucide-react";
import {
  getSavedConsent,
  saveConsent,
  OPEN_SETTINGS_EVENT,
  type UserConsentState,
} from "@/lib/consent-config";

export default function ConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Toggle states inside Customize modal
  const [analyticsConsent, setAnalyticsConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Initialize consent check after LCP / initial paint
  useEffect(() => {
    // Check if user already made a choice
    const existing = getSavedConsent();

    if (existing) {
      setAnalyticsConsent(existing.analytics);
      setMarketingConsent(existing.marketing);
    }

    // Schedule banner display after hero & LCP paint (700ms delay or idle callback)
    const timer = setTimeout(() => {
      setMounted(true);
      if (!existing) {
        setShowBanner(true);
      }
    }, 800);

    // Listen for custom event triggered from Footer or Privacy Policy
    const handleOpenSettings = () => {
      const current = getSavedConsent();
      if (current) {
        setAnalyticsConsent(current.analytics);
        setMarketingConsent(current.marketing);
      }
      setShowModal(true);
    };

    window.addEventListener(OPEN_SETTINGS_EVENT, handleOpenSettings);

    return () => {
      clearTimeout(timer);
      window.removeEventListener(OPEN_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  // Accessibility: Handle Escape key to close modal
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && showModal) {
        setShowModal(false);
        previousActiveElement.current?.focus();
      }
    },
    [showModal]
  );

  useEffect(() => {
    if (showModal) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      window.addEventListener("keydown", handleKeyDown);
      // Shift focus to modal container
      setTimeout(() => {
        modalRef.current?.focus();
      }, 50);
    } else {
      window.removeEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showModal, handleKeyDown]);

  const handleAcceptAll = () => {
    saveConsent(true, true);
    setAnalyticsConsent(true);
    setMarketingConsent(true);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleRejectAll = () => {
    saveConsent(false, false);
    setAnalyticsConsent(false);
    setMarketingConsent(false);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleSavePreferences = () => {
    saveConsent(analyticsConsent, marketingConsent);
    setShowBanner(false);
    setShowModal(false);
  };

  if (!mounted) return null;

  return (
    <>
      {/* --- 1. CONSENT CARD: floating bottom-left on desktop, full-width sheet on mobile --- */}
      {showBanner && !showModal && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-desc"
          className="fixed z-50 inset-x-0 bottom-16 lg:bottom-6 lg:left-6 lg:right-auto lg:w-[420px] px-3 lg:px-0 animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none"
        >
          <div className="bg-[#faf8f4] text-stone-900 border border-stone-200 rounded-2xl shadow-[0_12px_40px_-8px_rgba(0,0,0,0.25)] p-5 sm:p-6">
            <h3
              id="cookie-banner-title"
              className="font-serif text-lg font-medium tracking-tight text-stone-900"
            >
              Your privacy, your choice
            </h3>
            <p id="cookie-banner-desc" className="mt-2 text-[13px] leading-relaxed text-stone-600">
              We use essential cookies to keep the site and checkout working. With your permission we also use
              analytics and marketing cookies to improve our collections and measure our advertising. Manage your
              choices any time. See our{" "}
              <Link href="/privacy" className="underline underline-offset-2 text-stone-900 hover:text-amber-800">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/cookies" className="underline underline-offset-2 text-stone-900 hover:text-amber-800">
                Cookie Policy
              </Link>
              .
            </p>

            {/* Equal-prominence Reject / Accept (no dark pattern); Customize as a quiet text action */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleRejectAll}
                className="min-h-11 px-4 text-xs font-semibold tracking-wide uppercase rounded-lg border border-stone-900 text-stone-900 bg-transparent hover:bg-stone-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Reject all
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="min-h-11 px-4 text-xs font-semibold tracking-wide uppercase rounded-lg border border-stone-900 bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Accept all
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 min-h-10 text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Customize preferences
            </button>
          </div>
        </aside>
      )}

      {/* --- 2. CUSTOMIZE PREFERENCES MODAL --- */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          aria-describedby="cookie-modal-desc"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className="w-full max-w-2xl bg-[#faf8f4] text-stone-900 rounded-3xl border border-stone-200 shadow-2xl overflow-hidden focus:outline-none flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-amber-100 border border-amber-200 text-amber-800 shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="cookie-modal-title"
                    className="font-serif text-xl font-medium tracking-tight text-stone-900"
                  >
                    Cookie Preferences
                  </h2>
                  <p id="cookie-modal-desc" className="text-xs text-stone-600 mt-0.5">
                    Customize which optional tracking and analytics tags you permit.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                aria-label="Close preferences modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Toggles */}
            <div className="p-6 overflow-y-auto space-y-5 divide-y divide-stone-800/80">
              
              {/* Category 1: Strictly Necessary (Always On) */}
              <div className="pt-2 first:pt-0 flex items-start justify-between gap-4">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-stone-900">Strictly Necessary</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/50">
                      Always Active
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Essential for secure authentication, shopping cart memory, checkout transactions, and CSRF protection.
                    These cannot be switched off without disrupting core site functions.
                  </p>
                </div>

                {/* Disabled Toggle */}
                <div className="relative inline-flex items-center cursor-not-allowed opacity-80 shrink-0 mt-1">
                  <div className="w-11 h-6 bg-emerald-600 rounded-full transition-colors p-0.5">
                    <div className="w-5 h-5 bg-white rounded-full translate-x-5 shadow-xs flex items-center justify-center">
                      <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Category 2: Performance & Analytics (GA4 + Clarity) */}
              <div className="pt-5 flex items-start justify-between gap-4">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-stone-900">Analytics &amp; Heatmaps</span>
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 border border-stone-300">
                      GA4 &amp; Clarity
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Provides anonymized telemetry to evaluate website load speed (Google Analytics) and records interaction heatmaps &amp; scroll maps (Microsoft Clarity). Governed strictly under Google Consent Mode v2 and Clarity Consent v2.
                  </p>
                </div>

                {/* Analytics Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsConsent}
                  onClick={() => setAnalyticsConsent((prev) => !prev)}
                  className={`relative inline-flex items-center shrink-0 cursor-pointer w-11 h-6 rounded-full transition-colors mt-1 p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    analyticsConsent ? "bg-stone-900" : "bg-stone-300"
                  }`}
                  aria-label="Toggle analytics cookies"
                >
                  <span
                    className={`inline-block w-5 h-5 bg-white rounded-full transition-transform shadow-xs ${
                      analyticsConsent ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Category 3: Marketing & Ads Personalization */}
              <div className="pt-5 flex items-start justify-between gap-4">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-stone-900">Marketing &amp; Personalization</span>
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 border border-stone-300">
                      Targeted Ads
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Allows ad networks to measure campaign performance and deliver personalized carpet recommendations.
                    Controlled via <code>ad_storage</code>, <code>ad_user_data</code>, and <code>ad_personalization</code>.
                  </p>
                </div>

                {/* Marketing Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={marketingConsent}
                  onClick={() => setMarketingConsent((prev) => !prev)}
                  className={`relative inline-flex items-center shrink-0 cursor-pointer w-11 h-6 rounded-full transition-colors mt-1 p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    marketingConsent ? "bg-stone-900" : "bg-stone-300"
                  }`}
                  aria-label="Toggle marketing cookies"
                >
                  <span
                    className={`inline-block w-5 h-5 bg-white rounded-full transition-transform shadow-xs ${
                      marketingConsent ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

            </div>

            {/* Modal Footer Actions */}
            <div className="p-6 bg-stone-100/70 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-stone-600">
                <Info className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                <span>You can withdraw or update preferences anytime in our footer.</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-medium rounded-xl bg-stone-200 text-stone-700 border border-stone-300 hover:bg-stone-300 transition-colors cursor-pointer"
                >
                  Reject all
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-medium rounded-xl bg-stone-200 text-stone-700 border border-stone-300 hover:bg-stone-300 transition-colors cursor-pointer"
                >
                  Accept all
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer shadow-sm shadow-amber-900/30"
                >
                  Save preferences
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
