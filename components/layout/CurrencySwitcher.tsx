"use client";

import React, { useEffect } from "react";
import { useCurrencyStore, CURRENCIES } from "@/store/currency-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "@/lib/i18n/context";
import { ARABIC_CURRENCY_SYMBOLS } from "@/lib/i18n/formatters";

interface CurrencySwitcherProps {
  textColor?: string;
  className?: string;
}

export default function CurrencySwitcher({
  textColor = "text-stone-900",
  className = "",
}: CurrencySwitcherProps) {
  const {
    currency,
    setCurrency,
    autoDetectAndFetchRates,
    countryCode,
    countryName,
    isAutoDetected,
  } = useCurrencyStore();

  const locale = useLocale();
  const t = useTranslations("common");
  const isAr = locale === "ar";

  useEffect(() => {
    autoDetectAndFetchRates();
  }, [autoDetectAndFetchRates]);

  const activeCurr = CURRENCIES[currency] || CURRENCIES.INR;
  const activeSymbol = isAr
    ? ARABIC_CURRENCY_SYMBOLS[activeCurr.code] || activeCurr.symbol
    : activeCurr.symbol;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex items-center justify-center gap-1.5 min-w-[105px] px-2.5 py-1 rounded-full border border-stone-300/80 bg-white/80 backdrop-blur-xs hover:bg-white text-xs font-medium transition-all shadow-2xs ${textColor} ${className}`}
          title={
            countryName
              ? `Auto-detected location: ${countryName}`
              : t("aria.currency") || "Select Currency"
          }
          aria-label={t("aria.currency") || "Select Currency"}
        >
          <span className="text-sm leading-none shrink-0">{activeCurr.flag}</span>
          <span className="font-semibold tracking-tight shrink-0">{activeCurr.code}</span>
          <span className="text-stone-500 font-mono text-[11px] shrink-0">{activeSymbol}</span>
          <ChevronDown className="w-3 h-3 text-stone-400 shrink-0" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60 p-1.5 bg-white border border-stone-200 shadow-xl rounded-xl">
        <DropdownMenuLabel className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-stone-500" /> {t("currency") || "Currency"}
          </span>
          {countryCode && isAutoDetected && (
            <span className="text-[9px] font-normal text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
              Auto: {countryCode}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-stone-100" />

        {Object.values(CURRENCIES).map((curr) => {
          const isSelected = curr.code === currency;
          const currSymbol = isAr
            ? ARABIC_CURRENCY_SYMBOLS[curr.code] || curr.symbol
            : curr.symbol;
          return (
            <DropdownMenuItem
              key={curr.code}
              onClick={() => setCurrency(curr.code)}
              className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors ${
                isSelected
                  ? "bg-stone-100 font-bold text-stone-900"
                  : "hover:bg-stone-50 text-stone-700"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">{curr.flag}</span>
                <div className="flex flex-col">
                  <span className="font-semibold leading-tight">
                    {curr.code} ({currSymbol})
                  </span>
                  <span className="text-[10px] text-stone-400 font-normal">
                    {curr.name}
                  </span>
                </div>
              </div>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-stone-900" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
