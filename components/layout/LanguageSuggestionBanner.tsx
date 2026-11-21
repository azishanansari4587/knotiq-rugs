"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Languages, ArrowRight } from "lucide-react";
import { stripLocaleFromPath, getLocalizedPath } from "@/lib/i18n/navigation";

const DISMISS_KEY = "knotiq_lang_banner_dismissed_v1";

function setLanguageCookie(locale: string) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  }
}

export default function LanguageSuggestionBanner() {
  const pathname = usePathname() || "/";
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const { locale } = stripLocaleFromPath(pathname);
    if (locale !== "en") {
      return;
    }

    const isDismissed = localStorage.getItem(DISMISS_KEY) === "true";
    if (isDismissed) {
      return;
    }

    const browserLang = (typeof navigator !== "undefined" && navigator.language) || "";
    const isArabicBrowser = browserLang.toLowerCase().startsWith("ar");

    const cookies = typeof document !== "undefined" ? document.cookie : "";
    const countryMatch = cookies.match(/(?:^|;\s*)user-country=([A-Z]{2})/);
    const userCountry = countryMatch ? countryMatch[1] : "";

    const checkAndShow = (country: string) => {
      const isGcc = ["AE", "SA", "QA", "KW", "BH", "OM"].includes(country);
      if (isArabicBrowser || isGcc) {
        setIsVisible(true);
      }
    };

    if (userCountry || isArabicBrowser) {
      checkAndShow(userCountry);
    } else {
      fetch("/api/geo")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.country) {
            checkAndShow(data.country);
          }
        })
        .catch(() => {});
    }
  }, [pathname]);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, "true");
    setIsVisible(false);
  };

  const handleSwitchToArabic = () => {
    setLanguageCookie("ar");
    localStorage.setItem(DISMISS_KEY, "true");

    const { cleanPath } = stripLocaleFromPath(pathname);
    const query = typeof window !== "undefined" ? window.location.search.replace(/^\?/, "") : "";
    const fullPath = query ? `${cleanPath}?${query}` : cleanPath;
    window.location.href = getLocalizedPath(fullPath, "ar");
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Language suggestion"
      className="fixed bottom-4 start-4 end-4 sm:start-auto sm:end-6 sm:max-w-md z-40 bg-[#FAF8F5] border border-stone-200/90 text-stone-900 shadow-2xl rounded-2xl p-4 animate-in slide-in-from-bottom-3 duration-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200/80 flex items-center justify-center shrink-0">
            <Languages className="w-4 h-4 text-stone-700" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-900 leading-snug">
              تصفح بالعربية؟ • Browse in Arabic?
            </p>
            <p className="text-[11px] text-stone-500 leading-snug mt-0.5">
              Would you like to explore our luxury atelier collection in Arabic?
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss language suggestion"
          className="text-stone-400 hover:text-stone-700 p-1 -me-1 -mt-1 rounded-xs transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-stone-200/60">
        <button
          type="button"
          onClick={handleDismiss}
          className="px-3 py-1.5 text-[11px] font-medium text-stone-600 hover:text-stone-900 rounded-md transition-colors"
        >
          Stay in English
        </button>
        <button
          type="button"
          onClick={handleSwitchToArabic}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#11142A] hover:bg-stone-900 rounded-md shadow-2xs transition-all"
        >
          <span>التحويل إلى العربية</span>
          <ArrowRight className="w-3 h-3 rtl:rotate-180" />
        </button>
      </div>
    </aside>
  );
}
