"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("cookie_consent");
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleConsent = (level: "all" | "essential") => {
    try {
      localStorage.setItem("cookie_consent", level);
      // Dispatch custom event for telemetry listeners if any
      window.dispatchEvent(new CustomEvent("cookie_consent_updated", { detail: level }));
    } catch {
      // ignore
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie Privacy and Consent Settings"
      className="fixed bottom-20 left-4 right-4 sm:left-6 sm:right-auto sm:bottom-6 sm:max-w-[360px] w-auto sm:w-full z-[80] transition-opacity transition-transform duration-300 ease-out opacity-100 translate-y-0 motion-reduce:transition-none"
    >
      <div className="bg-white border border-stone-200 shadow-2xl rounded-2xl p-5 sm:p-6 relative overflow-hidden text-stone-900">
        <div className="absolute -top-6 -right-6 w-20 h-20 bg-stone-50 rounded-full z-0 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="p-2 bg-amber-50 rounded-xl text-amber-800" aria-hidden="true">
              <Cookie className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-medium text-stone-900 leading-snug">
                Your Privacy Choices
              </h3>
              <span className="text-[11px] text-stone-500 font-sans block">
                GDPR &amp; ePrivacy Compliant
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
            We use strictly necessary cookies for order processing and secure checkout. With your consent, we also use anonymous analytics to refine our artisan collections. Read our{" "}
            <Link href="/cookies" className="text-amber-900 font-semibold underline underline-offset-2 hover:text-amber-700">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-amber-900 font-semibold underline underline-offset-2 hover:text-amber-700">
              Privacy Policy
            </Link>.
          </p>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleConsent("all")}
              className="flex-1 min-h-10 bg-stone-900 text-white py-2 px-3.5 rounded-lg text-xs font-bold tracking-wider uppercase hover:bg-stone-800 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 shadow-xs cursor-pointer text-center"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => handleConsent("essential")}
              className="flex-1 min-h-10 bg-stone-100 text-stone-700 hover:bg-stone-200 py-2 px-3.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-colors active:scale-[0.98] border border-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer text-center"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}