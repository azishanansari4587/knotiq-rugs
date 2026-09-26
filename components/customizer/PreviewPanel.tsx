"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Sliders } from "lucide-react";

interface PreviewPanelProps {
  originalImageUrl: string;
  children: React.ReactNode; // RugCanvas component
  className?: string;
}

export function PreviewPanel({ originalImageUrl, children, className = "" }: PreviewPanelProps) {
  const [isComparing, setIsComparing] = useState(false);
  const [sliderPos, setSliderPos] = useState(50); // percentage 0-100
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (isDraggingRef.current && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    },
    [handleMove]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDraggingRef.current) {
        handleMove(e.clientX);
      }
    },
    [handleMove]
  );

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Mode Toggle Buttons */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2 bg-stone-900/80 backdrop-blur-md p-1 rounded-full shadow-lg border border-white/20">
        <button
          onClick={() => setIsComparing(false)}
          className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all ${
            !isComparing ? "bg-white text-stone-900 shadow-sm" : "text-white/80 hover:text-white"
          }`}
        >
          Customized
        </button>
        <button
          onClick={() => setIsComparing(true)}
          className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-1 ${
            isComparing ? "bg-white text-stone-900 shadow-sm" : "text-white/80 hover:text-white"
          }`}
        >
          <Sliders className="w-3 h-3" /> Compare
        </button>
      </div>

      {/* Main Preview Container */}
      <div
        ref={containerRef}
        onMouseDown={() => (isDraggingRef.current = true)}
        onMouseUp={() => (isDraggingRef.current = false)}
        onMouseLeave={() => (isDraggingRef.current = false)}
        onMouseMove={handleMouseMove}
        onTouchStart={() => (isDraggingRef.current = true)}
        onTouchEnd={() => (isDraggingRef.current = false)}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-square max-h-[560px] bg-stone-900 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center select-none"
      >
        {/* Customized Canvas View */}
        <div className="w-full h-full flex items-center justify-center">
          {children}
        </div>

        {/* Original Image Split Layer (Compare Mode Only) */}
        {isComparing && (
          <>
            <div
              className="absolute top-0 bottom-0 left-0 overflow-hidden pointer-events-none z-10"
              style={{ width: `${sliderPos}%` }}
            >
              <div className="relative w-full h-full aspect-square bg-stone-900 flex items-center justify-center">
                <Image
                  src={originalImageUrl}
                  alt="Original Rug"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
            </div>

            {/* Split Drag Line */}
            <div
              className="absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] cursor-ew-resize flex items-center justify-center"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="w-7 h-7 rounded-full bg-white text-stone-900 border border-stone-300 shadow-xl flex items-center justify-center -ml-[13px]">
                <Sliders className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Overlay Labels */}
            <span className="absolute bottom-4 left-4 z-20 text-[10px] font-bold uppercase tracking-widest bg-black/60 text-white px-2.5 py-1 rounded-md backdrop-blur-xs">
              Original
            </span>
            <span className="absolute bottom-4 right-4 z-20 text-[10px] font-bold uppercase tracking-widest bg-amber-500 text-stone-900 px-2.5 py-1 rounded-md shadow-md">
              Custom Dye
            </span>
          </>
        )}
      </div>
    </div>
  );
}
