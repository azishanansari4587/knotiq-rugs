"use client";

import React from "react";
import { Globe, MapPin } from "lucide-react";
import { COMMON_DESTINATION_COUNTRIES } from "@/lib/incoterms";

interface CartCountrySelectorProps {
  selectedCountry: string;
  onSelectCountry: (code: string) => void;
  disabled?: boolean;
}

export default function CartCountrySelector({
  selectedCountry,
  onSelectCountry,
  disabled = false,
}: CartCountrySelectorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value.toUpperCase();
    onSelectCountry(code);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label
          htmlFor="destination-country-select"
          className="text-ink-muted flex items-center gap-1.5 font-medium"
        >
          <MapPin className="w-3.5 h-3.5 text-accent-gold" />
          <span>Estimate Delivery Destination:</span>
        </label>
        <span className="text-[10px] font-mono text-ink-muted uppercase">
          {selectedCountry === "IN" ? "Domestic (GST Included)" : "DAP Incoterms"}
        </span>
      </div>

      <div className="relative">
        <select
          id="destination-country-select"
          value={selectedCountry.toUpperCase()}
          onChange={handleChange}
          disabled={disabled}
          className="w-full appearance-none px-3 py-2 pr-8 text-xs font-medium bg-surface border border-line rounded-md text-ink focus:outline-none focus:border-accent-navy transition-colors cursor-pointer disabled:opacity-60"
        >
          {COMMON_DESTINATION_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name} {c.code === "IN" ? "(Domestic)" : "(International — DAP)"}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-ink-muted">
          <Globe className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
