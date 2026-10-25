"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { X, Check } from "lucide-react";
import {
  getSavedConsent,
  saveConsent,
  OPEN_SETTINGS_EVENT,
} from "@/lib/consent-config";

export default function ConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Toggle states inside Customize modal (lazy-initialized from localStorage)
  const [analyticsConsent, setAnalyticsConsent] = useState(() => {
    if (typeof window !== "undefined") {
      return getSavedConsent()?.analytics ?? false;
    }
    return false;
  });
  const [marketingConsent, setMarketingConsent] = useState(() => {
    if (typeof window !== "undefined") {
      return getSavedConsent()?.marketing ?? false;
    }
    return false;
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Initialize consent check after initial paint
  useEffect(() => {
    const existing = getSavedConsent();

    // Schedule banner display after initial paint
    const timer = setTimeout(() => {
      setMounted(true);
      if (!existing) {
        setShowBanner(true);
      }
    }, 700);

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
      {/* --- 1. FLOATING LUXURY CONSENT CARD (Desktop Left / Mobile Sheet Above Bottom Nav) --- */}
      {showBanner && !showModal && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-desc"
          className="fixed bottom-16 inset-x-0 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[420px] sm:w-full z-50 p-5 sm:p-6 bg-[#faf8f4] text-stone-900 border-t sm:border border-stone-200/90 rounded-t-2xl sm:rounded-2xl shadow-[0_-4px_24px_rgba(28,25,23,0.08)] sm:shadow-[0_12px_40px_rgba(28,25,23,0.12)] transition-all duration-300 motion-reduce:transition-none"
        >
          <div className="space-y-4">
            {/* Header */}
            <div className="space-y-1.5">
              <h2
                id="cookie-banner-title"
                className="font-serif text-lg sm:text-xl font-medium tracking-tight text-stone-900"
              >
                Your privacy, your choice
              </h2>
              <p
                id="cookie-banner-desc"
                className="text-xs sm:text-[13px] text-stone-600 leading-relaxed font-sans"
              >
                We use strictly necessary cookies to ensure our atelier operates securely. With
                your consent, we also use analytics and personalization cookies to refine your
                handcrafted rug experience. Read our{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900 rounded-xs"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/cookies"
                  className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900 rounded-xs"
                >
                  Cookie Policy
                </Link>
                .
              </p>
            </div>

            {/* Buttons: Equal Prominence (Non-Dark Pattern) */}
            <div className="flex items-center gap-3 w-full">
              <button
                type="button"
                onClick={handleRejectAll}
                className="flex-1 min-h-10 py-2.5 px-4 text-xs font-semibold rounded-xl border border-stone-900 text-stone-900 bg-transparent hover:bg-stone-200/60 active:scale-[0.98] transition-all cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f4]"
              >
                Reject all
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 min-h-10 py-2.5 px-4 text-xs font-semibold rounded-xl border border-stone-900 text-white bg-stone-900 hover:bg-stone-800 active:scale-[0.98] transition-all cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f4]"
              >
                Accept all
              </button>
            </div>

            {/* Quiet Customization Link */}
            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="text-xs text-stone-500 hover:text-stone-900 underline underline-offset-4 transition-colors font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 rounded-xs"
              >
                Customize preferences
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* --- 2. CUSTOMIZE PREFERENCES MODAL (Ivory Luxury Theme) --- */}
      {showModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-xs motion-reduce:transition-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          aria-describedby="cookie-modal-desc"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className="w-full max-w-lg bg-[#faf8f4] text-stone-900 rounded-2xl sm:rounded-3xl border border-stone-200 shadow-2xl overflow-hidden focus:outline-none flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-stone-200/80 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="cookie-modal-title"
                  className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-stone-900"
                >
                  Cookie Preferences
                </h2>
                <p id="cookie-modal-desc" className="text-xs text-stone-600 leading-relaxed font-sans">
                  Customize your consent for optional analytics and personalized recommendations.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  previousActiveElement.current?.focus();
                }}
                className="p-1.5 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 cursor-pointer shrink-0"
                aria-label="Close preferences modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Switch Categories */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 divide-y divide-stone-200/80 font-sans">
              {/* Category 1: Strictly Necessary (Always Active) */}
              <div className="pt-2 first:pt-0 flex items-start justify-between gap-4">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-stone-900">Strictly Necessary</span>
                    <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-800">
                      Always Active
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Essential for secure authentication, shopping cart memory, checkout transactions,
                    and CSRF protection. These cannot be disabled.
                  </p>
                </div>

                {/* Disabled Active Switch */}
                <div className="relative inline-flex items-center cursor-not-allowed opacity-80 shrink-0 mt-1">
                  <div className="w-11 h-6 bg-stone-900 rounded-full transition-colors p-0.5">
                    <div className="w-5 h-5 bg-white rounded-full translate-x-5 shadow-xs flex items-center justify-center">
                      <Check className="w-3 h-3 text-stone-900 stroke-[2.5]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Category 2: Performance & Analytics (GA4 + Clarity) */}
              <div className="pt-5 flex items-start justify-between gap-4">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-stone-900">Analytics &amp; Heatmaps</span>
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                      GA4 &amp; Clarity
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Provides anonymized telemetry to evaluate website load speed and records
                    interaction heatmaps to help us improve atelier showcases. Governed under Google
                    Consent Mode v2 and Clarity Consent v2.
                  </p>
                </div>

                {/* Analytics Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsConsent}
                  onClick={() => setAnalyticsConsent((prev) => !prev)}
                  className={`relative inline-flex items-center shrink-0 cursor-pointer w-11 h-6 rounded-full transition-colors mt-1 p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f4] motion-reduce:transition-none ${
                    analyticsConsent ? "bg-stone-900" : "bg-stone-300"
                  }`}
                  aria-label="Toggle analytics cookies"
                >
                  <span
                    className={`inline-block w-5 h-5 bg-white rounded-full transition-transform shadow-xs motion-reduce:transition-none ${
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
                    <span className="text-[10px] uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                      Targeted Ads
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Allows ad networks to measure campaign performance and deliver personalized
                    rug recommendations. Controlled via <code>ad_storage</code>,{" "}
                    <code>ad_user_data</code>, and <code>ad_personalization</code>.
                  </p>
                </div>

                {/* Marketing Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={marketingConsent}
                  onClick={() => setMarketingConsent((prev) => !prev)}
                  className={`relative inline-flex items-center shrink-0 cursor-pointer w-11 h-6 rounded-full transition-colors mt-1 p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f4] motion-reduce:transition-none ${
                    marketingConsent ? "bg-stone-900" : "bg-stone-300"
                  }`}
                  aria-label="Toggle marketing cookies"
                >
                  <span
                    className={`inline-block w-5 h-5 bg-white rounded-full transition-transform shadow-xs motion-reduce:transition-none ${
                      marketingConsent ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-5 sm:p-6 bg-stone-100/70 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 font-sans">
              <span className="text-[11px] text-stone-500 text-center sm:text-left">
                Preferences can be adjusted anytime via the footer.
              </span>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                >
                  Reject all
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                >
                  Accept all
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 shadow-sm"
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
