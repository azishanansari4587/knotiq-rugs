"use client";

import React from "react";
import { ColorPicker } from "./ColorPicker";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColorPaletteProps {
  originalColors: string[];
  targetColors: string[];
  onChangeColor: (index: number, newColor: string) => void;
  onReset: () => void;
  isModified: boolean;
}

export function ColorPalette({
  originalColors,
  targetColors,
  onChangeColor,
  onReset,
  isModified,
}: ColorPaletteProps) {
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-base font-semibold text-stone-900">
            Rug Color Palette
          </h3>
          <p className="text-xs text-stone-500 font-light">
            Detected weave colors. Tap any dye to replace it in real time.
          </p>
        </div>

        {isModified && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs text-stone-500 hover:text-stone-900 gap-1.5 h-8"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Colors
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {originalColors.map((orig, idx) => {
          const target = targetColors[idx] || orig;
          const isChanged = orig.toUpperCase() !== target.toUpperCase();

          return (
            <div
              key={idx}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                isChanged ? "bg-amber-50/40 border-amber-200/80" : "bg-stone-50/70 border-stone-100"
              }`}
            >
              {/* Original Swatch */}
              <div className="flex items-center gap-2.5">
                <span
                  className="w-6 h-6 rounded-full border border-stone-300 shadow-2xs shrink-0"
                  style={{ backgroundColor: orig }}
                />
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-stone-400">
                    Dye #{idx + 1}
                  </span>
                  <span className="font-mono text-xs text-stone-700 font-medium">
                    {orig}
                  </span>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-stone-400" />

              {/* Target Color Picker */}
              <ColorPicker
                color={target}
                onChange={(newColor) => onChangeColor(idx, newColor)}
                label={`Replace Dye #${idx + 1}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
