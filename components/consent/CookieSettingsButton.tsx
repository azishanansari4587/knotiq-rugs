"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";
import { openCookieSettings } from "@/lib/consent-config";

interface CookieSettingsButtonProps {
  className?: string;
  variant?: "primary" | "secondary" | "link";
  children?: React.ReactNode;
}

export default function CookieSettingsButton({
  className = "",
  variant = "primary",
  children,
}: CookieSettingsButtonProps) {
  const baseClasses =
    variant === "link"
      ? "text-amber-800 underline hover:text-amber-900 inline-flex items-center gap-1.5 font-medium cursor-pointer"
      : variant === "secondary"
      ? "px-4 py-2 text-xs font-semibold rounded-xl bg-stone-200 text-stone-800 hover:bg-stone-300 transition-colors inline-flex items-center gap-2 cursor-pointer"
      : "px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#c29d59] text-stone-950 hover:bg-[#d4b06c] transition-colors inline-flex items-center gap-2 cursor-pointer shadow-xs";

  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={`${baseClasses} ${className}`}
    >
      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {children || "Open Cookie Settings"}
    </button>
  );
}
