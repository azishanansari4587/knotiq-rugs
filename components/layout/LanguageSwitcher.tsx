"use client";

import React, { useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Languages, Check } from "lucide-react";
import {
  SUPPORTED_LOCALES,
  type Locale,
  LOCALES_METADATA,
} from "@/lib/i18n/config";
import { getLocalizedPath, stripLocaleFromPath } from "@/lib/i18n/navigation";

interface LanguageSwitcherProps {
  textColor?: string;
  className?: string;
  align?: "start" | "end" | "center";
}

function setLocaleCookie(targetLocale: Locale) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${targetLocale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  }
}

export default function LanguageSwitcher({
  textColor = "text-stone-900",
  className = "",
  align = "end",
}: LanguageSwitcherProps) {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const { locale: currentLocale, cleanPath } = stripLocaleFromPath(pathname);
  const activeMeta = LOCALES_METADATA[currentLocale] || LOCALES_METADATA.en;

  const handleSelectLocale = (targetLocale: Locale) => {
    if (targetLocale === currentLocale) return;

    // Set functionality cookie (1 year, lax, path=/)
    setLocaleCookie(targetLocale);

    // Calculate target URL preserving query string
    const query = searchParams?.toString();
    const fullCleanPath = query ? `${cleanPath}?${query}` : cleanPath;
    const targetUrl = getLocalizedPath(fullCleanPath, targetLocale);

    startTransition(() => {
      window.location.href = targetUrl;
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Current language: ${activeMeta.nativeName}. Click to change language.`}
          className={`flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full border border-stone-300/80 bg-white/80 backdrop-blur-xs hover:bg-white text-xs font-medium transition-all shadow-2xs ${textColor} ${className}`}
        >
          <Languages className="w-3.5 h-3.5 text-stone-600 shrink-0" />
          <span className="font-semibold tracking-tight shrink-0">{activeMeta.nativeName}</span>
          <ChevronDown className="w-3 h-3 text-stone-400 shrink-0" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        className="w-56 p-1.5 bg-white border border-stone-200 shadow-xl rounded-xl z-50 text-stone-900"
      >
        <DropdownMenuLabel className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5 text-stone-500" /> Select Language
          </span>
          <span className="text-[9px] font-mono font-normal text-stone-400 uppercase">
            {activeMeta.dir}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-stone-100" />

        {SUPPORTED_LOCALES.map((loc) => {
          const meta = LOCALES_METADATA[loc];
          const isSelected = loc === currentLocale;

          return (
            <DropdownMenuItem
              key={loc}
              onClick={() => handleSelectLocale(loc)}
              className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors ${
                isSelected
                  ? "bg-stone-100 font-bold text-stone-900"
                  : "hover:bg-stone-50 text-stone-700"
              }`}
            >
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-stone-900 leading-tight">
                    {meta.nativeName}
                  </span>
                  {meta.dir === "rtl" && (
                    <span className="text-[9px] font-semibold tracking-wide text-amber-700 bg-amber-50 px-1 rounded-xs border border-amber-200">
                      RTL
                    </span>
                  )}
                  {loc === "en-XA" && (
                    <span className="text-[9px] font-semibold tracking-wide text-blue-700 bg-blue-50 px-1 rounded-xs border border-blue-200">
                      QA Test
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-stone-400 font-normal">
                  {meta.englishName} ({meta.code})
                </span>
              </div>
              {isSelected && <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
