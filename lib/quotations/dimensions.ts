/**
 * Knotiq Rugs — Rug Dimensions, Area, and Weight Calculator
 *
 * Helpers to parse rug dimensions (feet / inches / cm / meters),
 * compute square feet and square meters, and estimate approximate
 * artisanal hand-knotted rug weight for international DAP logistics.
 */

export interface ParsedDimensions {
  sqFt: number | null;
  sqM: number | null;
  widthFeet?: number;
  lengthFeet?: number;
  widthCm?: number;
  lengthCm?: number;
}

/**
 * Parses rug size strings such as:
 * - "8' x 10'" or "8x10" or "8 ft x 10 ft" or "9' x 12' (274 x 366 cm)"
 * - "240 x 300 cm" or "200x300cm"
 * - "2.4m x 3.0m"
 */
export function parseRugDimensions(sizeStr: string): ParsedDimensions {
  if (!sizeStr || typeof sizeStr !== "string") {
    return { sqFt: null, sqM: null };
  }

  // 1. Try matching explicit feet quotes: e.g. "8' x 10'" or "8ft x 10ft"
  const explicitFeetMatch = sizeStr.match(/(\d+(?:\.\d+)?)\s*(?:'|ft)\s*[xX*×]\s*(\d+(?:\.\d+)?)\s*(?:'|ft)?/i);
  if (explicitFeetMatch) {
    const w = parseFloat(explicitFeetMatch[1]);
    const l = parseFloat(explicitFeetMatch[2]);
    if (w >= 1 && l >= 1 && w <= 80 && l <= 80) {
      const sqFt = Math.round(w * l * 10) / 10;
      const sqM = Math.round(sqFt * 0.092903 * 100) / 100;
      return { sqFt, sqM, widthFeet: w, lengthFeet: l };
    }
  }

  // 2. Try matching cm in parentheses or standalone: e.g. "(240 x 300 cm)" or "240 x 300 cm"
  const cmMatch = sizeStr.match(/(\d+(?:\.\d+)?)\s*(?:cm)?\s*[xX*×]\s*(\d+(?:\.\d+)?)\s*cm/i);
  if (cmMatch) {
    const wCm = parseFloat(cmMatch[1]);
    const lCm = parseFloat(cmMatch[2]);
    if (wCm > 20 && lCm > 20 && wCm < 2000 && lCm < 2000) {
      const sqM = Math.round((wCm / 100) * (lCm / 100) * 100) / 100;
      const sqFt = Math.round(sqM * 10.7639 * 10) / 10;
      return { sqFt, sqM, widthCm: wCm, lengthCm: lCm };
    }
  }

  // 2. Try matching meter pattern: e.g. "2.4m x 3.0m" or "2.4 x 3.0 m"
  const meterMatch = sizeStr.match(/(\d+(?:\.\d+)?)\s*m\s*[xX*×]\s*(\d+(?:\.\d+)?)\s*m/i);
  if (meterMatch) {
    const wM = parseFloat(meterMatch[1]);
    const lM = parseFloat(meterMatch[2]);
    if (wM > 0.3 && lM > 0.3 && wM < 30 && lM < 30) {
      const sqM = Math.round(wM * lM * 100) / 100;
      const sqFt = Math.round(sqM * 10.7639 * 10) / 10;
      return { sqFt, sqM };
    }
  }

  // 3. Try matching feet pattern: e.g. "8' x 10'" or "8'x10'" or "8 x 10" or "9.5 x 12.5"
  const feetMatch = sizeStr.match(/(\d+(?:\.\d+)?)\s*(?:'|ft)?\s*[xX*×]\s*(\d+(?:\.\d+)?)\s*(?:'|ft)?/i);
  if (feetMatch) {
    const w = parseFloat(feetMatch[1]);
    const l = parseFloat(feetMatch[2]);
    // Reasonable rug dimensions in feet (between 1ft and 60ft)
    if (w >= 1 && l >= 1 && w <= 80 && l <= 80) {
      const sqFt = Math.round(w * l * 10) / 10;
      const sqM = Math.round(sqFt * 0.092903 * 100) / 100;
      return { sqFt, sqM, widthFeet: w, lengthFeet: l };
    }
  }

  return { sqFt: null, sqM: null };
}

/**
 * Estimates approximate weight for hand-knotted / hand-tufted rugs.
 * Standard artisan wool/silk rugs average ~3.5 to 4.0 kg per square meter (approx 0.72 - 0.82 lbs / sq ft).
 */
export function estimateRugWeight(options: {
  sizeStr?: string;
  areaValue?: number;
  areaUnit?: string;
  craft?: string;
}): {
  kg: number | null;
  lbs: number | null;
  formattedText: string | null;
} {
  let sqM: number | null = null;

  if (options.areaValue && options.areaValue > 0) {
    if (options.areaUnit === "SQ_M") {
      sqM = options.areaValue;
    } else {
      sqM = Math.round(options.areaValue * 0.092903 * 100) / 100;
    }
  } else if (options.sizeStr) {
    const parsed = parseRugDimensions(options.sizeStr);
    sqM = parsed.sqM;
  }

  if (!sqM || sqM <= 0) {
    return { kg: null, lbs: null, formattedText: null };
  }

  // Weight density based on craft (kg per sq meter)
  let kgPerSqM = 3.75; // Standard high-knot wool/silk average
  if (options.craft?.toLowerCase().includes("tufted")) {
    kgPerSqM = 4.2; // Tufted with latex backing is heavier
  } else if (options.craft?.toLowerCase().includes("flatweave") || options.craft?.toLowerCase().includes("kilim") || options.craft?.toLowerCase().includes("dhurrie")) {
    kgPerSqM = 2.2; // Flatweaves are lighter
  }

  const kg = Math.round(sqM * kgPerSqM);
  const lbs = Math.round(kg * 2.20462);

  return {
    kg,
    lbs,
    formattedText: `Approx. ${kg} kg (${lbs} lbs)`,
  };
}
