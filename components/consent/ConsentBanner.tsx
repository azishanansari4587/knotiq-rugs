"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck, X, SlidersHorizontal, Check, Info } from "lucide-react";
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
      {/* --- 1. BOTTOM CONSENT BANNER (Desktop Bar / Mobile Sheet) --- */}
      {showBanner && !showModal && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-desc"
          className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-5 md:p-6 bg-[#1a1a1a]/95 backdrop-blur-md text-stone-100 border-t border-[#333333] shadow-2xl transition-all duration-300 transform translate-y-0"
          style={{ willChange: "transform" }}
        >
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 md:gap-6">
            
            {/* Banner Text Content */}
            <div className="flex items-start gap-3.5 max-w-3xl">
              <div className="p-2.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0 mt-0.5">
                <Cookie className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3
                  id="cookie-banner-title"
                  className="font-serif text-base sm:text-lg font-medium tracking-tight text-white flex items-center gap-2"
                >
                  Cookie Preferences &amp; Privacy
                  <span className="text-[10px] font-sans font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700">
                    Consent Mode v2
                  </span>
                </h3>
                <p id="cookie-banner-desc" className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  We use cookies to improve your browsing experience, analyze site traffic, and deliver personalized
                  handcrafted rug recommendations.{" "}
                  <span className="text-stone-400">
                    (Hum aapka experience behtar banane aur site traffic samajhne ke liye cookies use karte hain.)
                  </span>{" "}
                  You can accept all, reject non-essential cookies, or customize your preferences. Review our{" "}
                  <Link
                    href="/privacy"
                    className="underline text-amber-300 hover:text-amber-200 focus-visible:ring-1 focus-visible:ring-amber-400 rounded-xs"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/cookies"
                    className="underline text-amber-300 hover:text-amber-200 focus-visible:ring-1 focus-visible:ring-amber-400 rounded-xs"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* 3 Buttons with Equal Prominence (Non-Dark Pattern) */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
              <button
                type="button"
                onClick={handleRejectAll}
                className="flex-1 sm:flex-none px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl bg-stone-800 text-stone-200 border border-stone-700 hover:bg-stone-700 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 active:scale-95 text-center"
              >
                Reject all
              </button>

              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="flex-1 sm:flex-none px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl bg-stone-800 text-stone-200 border border-stone-700 hover:bg-stone-700 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 active:scale-95 inline-flex items-center justify-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Customize
              </button>

              <button
                type="button"
                onClick={handleAcceptAll}
                className="w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#c29d59] text-stone-950 hover:bg-[#d4b06c] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 active:scale-95 text-center shadow-md shadow-amber-900/20"
              >
                Accept all
              </button>
            </div>

          </div>
        </aside>
      )}

      {/* --- 2. CUSTOMIZE PREFERENCES MODAL --- */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          aria-describedby="cookie-modal-desc"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className="w-full max-w-2xl bg-[#1f1f1d] text-stone-100 rounded-3xl border border-stone-800 shadow-2xl overflow-hidden focus:outline-none flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="cookie-modal-title"
                    className="font-serif text-xl font-medium tracking-tight text-white"
                  >
                    Cookie Preferences
                  </h2>
                  <p id="cookie-modal-desc" className="text-xs text-stone-400 mt-0.5">
                    Customize which optional tracking and analytics tags you permit.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
                    <span className="font-medium text-sm text-white">Strictly Necessary</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/50">
                      Always Active
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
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
                    <span className="font-medium text-sm text-white">Analytics &amp; Heatmaps</span>
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700">
                      GA4 &amp; Clarity
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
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
                    analyticsConsent ? "bg-[#c29d59]" : "bg-stone-700"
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
                    <span className="font-medium text-sm text-white">Marketing &amp; Personalization</span>
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700">
                      Targeted Ads
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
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
                    marketingConsent ? "bg-[#c29d59]" : "bg-stone-700"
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
            <div className="p-6 bg-stone-900/60 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-stone-400">
                <Info className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>You can withdraw or update preferences anytime in our footer.</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-medium rounded-xl bg-stone-800 text-stone-300 border border-stone-700 hover:bg-stone-700 hover:text-white transition-colors cursor-pointer"
                >
                  Reject all
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-medium rounded-xl bg-stone-800 text-stone-300 border border-stone-700 hover:bg-stone-700 hover:text-white transition-colors cursor-pointer"
                >
                  Accept all
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-[#c29d59] text-stone-950 hover:bg-[#d4b06c] transition-colors cursor-pointer shadow-sm shadow-amber-900/30"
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
