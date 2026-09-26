"use client";

import React, { useRef, useEffect, useCallback, useImperativeHandle, forwardRef } from "react";

export interface RugCanvasRef {
  exportPreviewImage: () => string;
}

interface RugCanvasProps {
  imageUrl: string;
  originalColors: string[];
  targetColors: string[];
  className?: string;
  onRenderComplete?: () => void;
}

// Convert HEX to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace("#", "");
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// Convert RGB to HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

// Convert HSL back to RGB
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

// Euclidean distance in RGB space
function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.sqrt(Math.pow(r1 - r2, 2) + Math.pow(g1 - g2, 2) + Math.pow(b1 - b2, 2));
}

export const RugCanvas = forwardRef<RugCanvasRef, RugCanvasProps>(
  ({ imageUrl, originalColors, targetColors, className = "", onRenderComplete }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const originalImageDataRef = useRef<ImageData | null>(null);
    const imageObjRef = useRef<HTMLImageElement | null>(null);

    // Expose export function to parent
    useImperativeHandle(ref, () => ({
      exportPreviewImage: () => {
        if (!canvasRef.current) return "";
        return canvasRef.current.toDataURL("image/webp", 0.85);
      },
    }));

    // Preload image and initialize original image buffer
    useEffect(() => {
      if (!imageUrl) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;

      img.onload = () => {
        imageObjRef.current = img;
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 800;

        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        originalImageDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
        recolorCanvas();
      };
    }, [imageUrl]);

    // Fast Texture-Preserving Recoloring Algorithm (<30ms)
    const recolorCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      const originalData = originalImageDataRef.current;
      if (!canvas || !originalData) return;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      // Check if any color has actually changed
      const isUnchanged = originalColors.every((c, i) => c.toUpperCase() === targetColors[i]?.toUpperCase());

      if (isUnchanged) {
        ctx.putImageData(originalData, 0, 0);
        onRenderComplete?.();
        return;
      }

      // Convert Original and Target Hex arrays to RGB & HSL
      const origRgb = originalColors.map(hexToRgb);
      const targetRgb = targetColors.map(hexToRgb);
      const targetHsl = targetRgb.map((c) => rgbToHsl(c.r, c.g, c.b));

      // Create writable pixel buffer copy
      const newImageData = ctx.createImageData(originalData.width, originalData.height);
      const src = originalData.data;
      const dest = newImageData.data;

      // Maximum distance threshold for color matching
      const threshold = 140;

      for (let i = 0; i < src.length; i += 4) {
        const r = src[i];
        const g = src[i + 1];
        const b = src[i + 2];
        const a = src[i + 3];

        dest[i + 3] = a; // Preserve alpha channel 100%

        if (a < 10) {
          dest[i] = r;
          dest[i + 1] = g;
          dest[i + 2] = b;
          continue;
        }

        // Find closest matching original color
        let minDistance = Infinity;
        let matchedIndex = -1;

        for (let c = 0; c < origRgb.length; c++) {
          const dist = colorDistance(r, g, b, origRgb[c].r, origRgb[c].g, origRgb[c].b);
          if (dist < minDistance) {
            minDistance = dist;
            matchedIndex = c;
          }
        }

        if (matchedIndex !== -1 && minDistance < threshold) {
          // Calculate blend weight based on distance
          const weight = Math.max(0, 1 - minDistance / threshold);

          // Get pixel lightness to PRESERVE rug weave texture & shadows 100%
          const pixelHsl = rgbToHsl(r, g, b);
          const tHsl = targetHsl[matchedIndex];

          // Target hue and saturation, but ORIGINAL pixel lightness (l)!
          const newHsl = {
            h: tHsl.h,
            s: tHsl.s * 0.9 + pixelHsl.s * 0.1, // blend saturation
            l: pixelHsl.l,                      // KEEP ORIGINAL LIGHTNESS
          };

          const recoloredRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);

          // Blend recolored pixel with original based on distance weight
          dest[i] = Math.round(recoloredRgb.r * weight + r * (1 - weight));
          dest[i + 1] = Math.round(recoloredRgb.g * weight + g * (1 - weight));
          dest[i + 2] = Math.round(recoloredRgb.b * weight + b * (1 - weight));
        } else {
          dest[i] = r;
          dest[i + 1] = g;
          dest[i + 2] = b;
        }
      }

      ctx.putImageData(newImageData, 0, 0);
      onRenderComplete?.();
    }, [originalColors, targetColors, onRenderComplete]);

    // Recolor when target colors change
    useEffect(() => {
      recolorCanvas();
    }, [targetColors, recolorCanvas]);

    return (
      <canvas
        ref={canvasRef}
        className={`max-w-full max-h-full object-contain rounded-lg shadow-xl ${className}`}
      />
    );
  }
);

RugCanvas.displayName = "RugCanvas";
