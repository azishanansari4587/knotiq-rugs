"use client";
import React, { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const hasAccepted = localStorage.getItem("cookie_consent");
      if (!hasAccepted) {
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem("cookie_consent", "true");
    } catch {
      // ignore
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent banner"
      className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-[320px] w-auto sm:w-full z-[9999] transition-opacity transition-transform duration-300 ease-out opacity-100 translate-y-0 motion-reduce:transition-none"
    >
      <div className="bg-white border border-stone-200 shadow-2xl rounded-xl p-6 relative overflow-hidden">
        <div className="absolute -top-6 -right-6 w-20 h-20 bg-stone-50 rounded-full z-0 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-stone-100 rounded-full text-stone-900" aria-hidden="true">
              <Cookie className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900">
              We use cookies
            </h3>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed mb-6">
            We use cookies to enhance your browsing experience and analyze our
            traffic. By clicking &quot;Accept&quot;, you consent to our use of cookies.
          </p>

          <button
            onClick={handleAccept}
            className="w-full min-h-11 bg-stone-900 text-white py-3 px-4 rounded-lg text-sm font-bold tracking-wide uppercase hover:bg-stone-800 transition-colors active:scale-[0.98] shadow-lg shadow-stone-900/20"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}