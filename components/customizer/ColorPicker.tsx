"use client";

import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";

interface ColorPickerProps {
  color: string;
  onChange: (newColor: string) => void;
  label?: string;
}

// Preset Luxury Dye Palettes
const LUXURY_DYES = [
  { name: "Cream Ivory", hex: "#F5EAD7" },
  { name: "Desert Sand", hex: "#D8C2A5" },
  { name: "Terracotta Rust", hex: "#C76B3C" },
  { name: "Royal Navy", hex: "#1D3557" },
  { name: "Vintage Sage", hex: "#87A96B" },
  { name: "Ochre Gold", hex: "#D4AF37" },
  { name: "Charcoal Slate", hex: "#262626" },
  { name: "Dusty Rose", hex: "#D4A59A" },
  { name: "Midnight Indigo", hex: "#0B1D3A" },
  { name: "Warm Olive", hex: "#556B2F" },
  { name: "Heritage Crimson", hex: "#800020" },
  { name: "Soft Linen", hex: "#EAE6DF" },
];

export function ColorPicker({ color, onChange, label }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputHex, setInputHex] = useState(color);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputHex(val);
    if (/^#[0-9A-F]{6}$/i.test(val)) {
      onChange(val.toUpperCase());
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-stone-300 hover:border-stone-500 bg-white shadow-2xs transition-all text-xs font-medium group cursor-pointer"
          title={label || "Change dye color"}
        >
          <span
            className="w-5 h-5 rounded-full border border-stone-300 shadow-inner shrink-0 group-hover:scale-105 transition-transform"
            style={{ backgroundColor: color }}
          />
          <span className="font-mono text-stone-700 uppercase">{color}</span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 p-4 bg-white border border-stone-200 shadow-2xl rounded-xl space-y-4 z-50">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-1">
            {label || "Select Dye Color"}
          </h4>
          <p className="text-[11px] text-stone-400">Choose from luxury artisan dyes or pick custom color.</p>
        </div>

        {/* Preset Luxury Swatches */}
        <div className="grid grid-cols-4 gap-2">
          {LUXURY_DYES.map((dye) => {
            const isSelected = dye.hex.toUpperCase() === color.toUpperCase();
            return (
              <button
                key={dye.hex}
                onClick={() => {
                  onChange(dye.hex);
                  setInputHex(dye.hex);
                  setIsOpen(false);
                }}
                className={`relative w-10 h-10 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                  isSelected ? "border-stone-900 ring-2 ring-stone-900 scale-105" : "border-stone-200 hover:scale-105"
                }`}
                style={{ backgroundColor: dye.hex }}
                title={dye.name}
              >
                {isSelected && <Check className="w-4 h-4 text-white drop-shadow-md" />}
              </button>
            );
          })}
        </div>

        {/* Custom Hex / Picker Input */}
        <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
          <input
            type="color"
            value={color}
            onChange={(e) => {
              onChange(e.target.value.toUpperCase());
              setInputHex(e.target.value.toUpperCase());
            }}
            className="w-8 h-8 rounded border border-stone-300 cursor-pointer p-0 overflow-hidden shrink-0"
          />
          <input
            type="text"
            value={inputHex}
            onChange={handleHexChange}
            placeholder="#HEX"
            maxLength={7}
            className="flex-1 font-mono text-xs uppercase px-2.5 py-1.5 border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-stone-900 bg-stone-50 text-stone-900"
          />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
