import { Shape } from "@/lib/rug-sizes";
import {
  MeasurementUnit,
  ParsedRugSize,
  RecommendationResult,
  RoomRecommendationInput,
  RoomType,
  SizeRecommendation,
  StoredRoomPreferences,
} from "./types";

/**
 * Standard conversions
 */
export const CM_PER_INCH = 2.54;
export const CM_PER_FOOT = 30.48;

/**
 * Convert any unit to centimeters
 */
export function toCm(val: number, unit: MeasurementUnit): number {
  if (isNaN(val) || val <= 0) return 0;
  if (unit === "ft") return Math.round(val * CM_PER_FOOT);
  if (unit === "m") return Math.round(val * 100);
  return Math.round(val);
}

/**
 * Convert centimeters to target unit
 */
export function fromCm(cm: number, unit: MeasurementUnit): number {
  if (isNaN(cm) || cm <= 0) return 0;
  if (unit === "ft") return Number((cm / CM_PER_FOOT).toFixed(1));
  if (unit === "m") return Number((cm / 100).toFixed(2));
  return Math.round(cm);
}

/**
 * Format centimeters into formatted string with units
 */
export function formatDim(cm: number, unit: MeasurementUnit): string {
  const val = fromCm(cm, unit);
  if (unit === "ft") {
    const totalInches = Math.round(cm / CM_PER_INCH);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return `${feet}' ${inches}" (${Math.round(cm)} cm)`;
  }
  if (unit === "m") {
    return `${val.toFixed(2)} m (${Math.round(cm)} cm)`;
  }
  return `${Math.round(cm)} cm (${(cm / CM_PER_FOOT).toFixed(1)} ft)`;
}

/**
 * Sensible default room dimensions per room type
 */
export const ROOM_DEFAULTS: Record<
  RoomType,
  {
    lengthFt: number;
    widthFt: number;
    minFt: number;
    maxFt: number;
    label: string;
    description: string;
  }
> = {
  living: {
    lengthFt: 18,
    widthFt: 14,
    minFt: 8,
    maxFt: 40,
    label: "Living Room",
    description: "Anchor conversation areas with harmonious bare-floor borders",
  },
  bedroom: {
    lengthFt: 16,
    widthFt: 13,
    minFt: 8,
    maxFt: 35,
    label: "Bedroom",
    description: "Provide tactile warmth as feet touch the floor each morning",
  },
  dining: {
    lengthFt: 15,
    widthFt: 12,
    minFt: 8,
    maxFt: 35,
    label: "Dining Room",
    description: "Keep dining chair legs securely on the weave when pulled out",
  },
  hallway: {
    lengthFt: 16,
    widthFt: 4.5,
    minFt: 3,
    maxFt: 45,
    label: "Hallway / Entry",
    description: "Guide circulation while exposing elegant flooring along borders",
  },
  office: {
    lengthFt: 13,
    widthFt: 11,
    minFt: 7,
    maxFt: 30,
    label: "Home Office",
    description: "Accommodate desk footprint and effortless chair mobility",
  },
  kids: {
    lengthFt: 13,
    widthFt: 11,
    minFt: 7,
    maxFt: 30,
    label: "Kids / Nursery",
    description: "Soft, resilient landing surface for play and story time",
  },
};

/**
 * Initial stored preferences fallback
 */
export const DEFAULT_PREFERENCES: StoredRoomPreferences = {
  roomType: "living",
  roomLength: 18,
  roomWidth: 14,
  unit: "ft",
  livingLayout: "front-legs",
  bedSize: "queen",
  bedroomPlacement: "under-bed",
  diningSeats: 6,
};

/**
 * Parse standard rug size strings into numeric dimensions
 * e.g. "8 x 10" -> width: 240cm (8ft), length: 300cm (10ft)
 * e.g. "6 x 6" Round -> width: 180cm, length: 180cm
 */
export function parseRugSize(size_ft: string, size_cm?: string, shape: Shape = "Rectangle"): ParsedRugSize | null {
  if (!size_ft) return null;

  // Filter out sample sizes
  if (/sample|swatch/i.test(size_ft) || /1\.5\s*x\s*1\.5/i.test(size_ft)) {
    return null;
  }

  const isRound = shape === "Round" || /round/i.test(size_ft);
  const isRunner = shape === "Runner" || /runner/i.test(size_ft);

  // Parse ft
  const matchFt = size_ft.match(/([\d.]+)\s*x\s*([\d.]+)/i);
  if (!matchFt) return null;

  const dim1Ft = parseFloat(matchFt[1]);
  const dim2Ft = parseFloat(matchFt[2]);
  if (isNaN(dim1Ft) || isNaN(dim2Ft)) return null;

  const widthFt = Math.min(dim1Ft, dim2Ft);
  const lengthFt = Math.max(dim1Ft, dim2Ft);

  let widthCm = Math.round(widthFt * CM_PER_FOOT);
  let lengthCm = Math.round(lengthFt * CM_PER_FOOT);

  // If size_cm is explicitly provided, prefer it for millimeter accuracy
  if (size_cm) {
    const matchCm = size_cm.match(/([\d.]+)\s*x\s*([\d.]+)/i);
    if (matchCm) {
      const c1 = parseFloat(matchCm[1]);
      const c2 = parseFloat(matchCm[2]);
      if (!isNaN(c1) && !isNaN(c2)) {
        widthCm = Math.min(c1, c2);
        lengthCm = Math.max(c1, c2);
      }
    }
  }

  const cleanSizeFt = isRound ? `${lengthFt} x ${lengthFt}` : `${widthFt} x ${lengthFt}`;
  const cleanSizeCm = isRound ? `${lengthCm} x ${lengthCm}` : `${widthCm} x ${lengthCm}`;

  return {
    size_ft: cleanSizeFt,
    size_cm: cleanSizeCm,
    shape,
    widthCm: isRound ? lengthCm : widthCm,
    lengthCm,
    widthFt: isRound ? lengthFt : widthFt,
    lengthFt,
    isRound,
    isRunner,
  };
}

/**
 * Standard furniture footprint dimensions in cm
 */
export const FURNITURE_SPECS = {
  living: {
    sofa: { width: 215, depth: 95 },
    coffeeTable: { width: 120, depth: 65 },
    accentChair: { width: 80, depth: 85 },
  },
  dining: {
    table4: { width: 90, length: 150 },
    table6: { width: 95, length: 195 },
    table8: { width: 100, length: 245 },
    chairPulloutMarginCm: 60, // Extends at least 60 cm beyond table on every side
  },
  bedroom: {
    king: { width: 193, length: 203 },
    queen: { width: 152, length: 203 },
    single: { width: 99, length: 190 },
    nightstand: { width: 55, depth: 45 },
    bedMarginCm: 50, // Extends 45-60 cm beyond sides and foot
  },
  hallway: {
    sideMarginMinCm: 15,
    sideMarginMaxCm: 25,
    endMarginMinCm: 30,
    endMarginMaxCm: 60,
  },
};

/**
 * Pure recommendation calculator
 */
export function calculateRoomRugRecommendation(
  input: RoomRecommendationInput
): RecommendationResult {
  const {
    roomType,
    roomLength,
    roomWidth,
    unit,
    livingLayout = "front-legs",
    bedSize = "queen",
    bedroomPlacement = "under-bed",
    diningSeats = 6,
    availableSizes,
    preferredShape,
  } = input;

  // Convert room dimensions to cm (length >= width convention)
  const rawL = toCm(roomLength, unit);
  const rawW = toCm(roomWidth, unit);
  const roomLengthCm = Math.max(rawL, rawW);
  const roomWidthCm = Math.min(rawL, rawW);

  // Validation: room must be at least minimum viable dimension
  if (roomWidthCm < 90 || roomLengthCm < 90) {
    return {
      roomType,
      roomLengthCm,
      roomWidthCm,
      bestFit: null,
      cozyFit: null,
      statementFit: null,
      allRecommendations: [],
      noFit: true,
      noFitReason: "Please enter valid room dimensions (minimum 3 ft / 90 cm).",
    };
  }

  // Deduplicate and filter available sizes
  const uniqueSizesMap = new Map<string, ParsedRugSize>();
  for (const s of availableSizes) {
    if (preferredShape && s.shape !== preferredShape && preferredShape !== "Rectangle") {
      // If user specifically filtered shape, respect it unless preferred is standard
      continue;
    }
    const key = `${s.shape}_${s.widthCm}_${s.lengthCm}`;
    if (!uniqueSizesMap.has(key)) {
      uniqueSizesMap.set(key, s);
    }
  }

  const candidateSizes = Array.from(uniqueSizesMap.values());
  if (candidateSizes.length === 0) {
    return {
      roomType,
      roomLengthCm,
      roomWidthCm,
      bestFit: null,
      cozyFit: null,
      statementFit: null,
      allRecommendations: [],
      noFit: true,
      noFitReason: "This product currently has no standard variants available for recommendation.",
    };
  }

  // Calculate target ideal rug dimensions based on room type and rules
  let targetIdealWidthCm = 0;
  let targetIdealLengthCm = 0;
  let minViableWidthCm = 0;
  let minViableLengthCm = 0;
  let maxAllowableWidthCm = roomWidthCm - 50; // at least 25 cm bare floor on each side
  let maxAllowableLengthCm = roomLengthCm - 50;

  switch (roomType) {
    case "living": {
      if (livingLayout === "all-on") {
        // Sofa + coffee table + chairs completely on rug
        targetIdealWidthCm = Math.min(roomWidthCm - 70, 300);
        targetIdealLengthCm = Math.min(roomLengthCm - 70, 420);
        minViableWidthCm = 240;
        minViableLengthCm = 300;
      } else if (livingLayout === "coffee-table") {
        // Only coffee table on rug, floats in center
        targetIdealWidthCm = 150;
        targetIdealLengthCm = 240;
        minViableWidthCm = 120;
        minViableLengthCm = 180;
      } else {
        // "front-legs" (default, most popular)
        // Front feet of sofa (width ~215cm) on rug, coffee table centered
        targetIdealWidthCm = Math.min(roomWidthCm - 90, 240);
        targetIdealLengthCm = Math.min(roomLengthCm - 90, 300);
        minViableWidthCm = 150;
        minViableLengthCm = 240;
      }
      break;
    }

    case "dining": {
      const tableSpec =
        diningSeats === 8
          ? FURNITURE_SPECS.dining.table8
          : diningSeats === 4
          ? FURNITURE_SPECS.dining.table4
          : FURNITURE_SPECS.dining.table6;

      // Rule: "rug extends at least 60 cm beyond the table on every side"
      const pullout = FURNITURE_SPECS.dining.chairPulloutMarginCm;
      minViableWidthCm = tableSpec.width + 2 * pullout;
      minViableLengthCm = tableSpec.length + 2 * pullout;

      targetIdealWidthCm = minViableWidthCm + 15;
      targetIdealLengthCm = minViableLengthCm + 15;
      break;
    }

    case "bedroom": {
      if (bedroomPlacement === "beside-bed") {
        // Runners on sides of bed
        targetIdealWidthCm = 75;
        targetIdealLengthCm = Math.min(roomLengthCm - 80, 240);
        minViableWidthCm = 60;
        minViableLengthCm = 180;
      } else {
        // "under-bed" (bottom 2/3 of bed)
        // Rule: "rug extends at least 45-60 cm beyond the bed on the sides and foot"
        const bed =
          bedSize === "king"
            ? FURNITURE_SPECS.bedroom.king
            : bedSize === "single"
            ? FURNITURE_SPECS.bedroom.single
            : FURNITURE_SPECS.bedroom.queen;

        const sideMargin = FURNITURE_SPECS.bedroom.bedMarginCm;
        minViableWidthCm = bed.width + 2 * sideMargin;
        minViableLengthCm = Math.min(roomLengthCm - 70, 300);

        targetIdealWidthCm = minViableWidthCm + 10;
        targetIdealLengthCm = minViableLengthCm + 20;
      }
      break;
    }

    case "hallway": {
      // Rule: runner width = hallway width minus 15-20 cm each side; length = hallway length minus 30-45 cm per end
      const sideMargin = 18;
      const endMargin = 40;
      targetIdealWidthCm = Math.max(60, roomWidthCm - 2 * sideMargin);
      targetIdealLengthCm = Math.max(150, roomLengthCm - 2 * endMargin);
      minViableWidthCm = Math.max(50, roomWidthCm - 2 * 25);
      minViableLengthCm = Math.max(120, roomLengthCm - 2 * 60);
      break;
    }

    case "office": {
      // Desk + rolling chair
      targetIdealWidthCm = 180;
      targetIdealLengthCm = 270;
      minViableWidthCm = 150;
      minViableLengthCm = 210;
      break;
    }

    case "kids": {
      // Play center or room rug
      targetIdealWidthCm = Math.min(roomWidthCm - 90, 180);
      targetIdealLengthCm = Math.min(roomLengthCm - 90, 270);
      minViableWidthCm = 120;
      minViableLengthCm = 180;
      break;
    }
  }

  // Minimum bare floor rule: Leave 30-60 cm (default 45 cm) bare floor between rug and walls
  const minBareFloorCm = 25; // absolute minimum margin to not hit walls

  // Evaluate and score all candidate sizes
  const evaluatedSizes: SizeRecommendation[] = [];

  for (const s of candidateSizes) {
    // For hallway, strictly prioritize Runner shapes
    if (roomType === "hallway" && !s.isRunner && s.widthCm > roomWidthCm - 30) {
      continue;
    }

    // Clearance when centered in room
    const clearanceW = (roomWidthCm - s.widthCm) / 2;
    const clearanceL = (roomLengthCm - s.lengthCm) / 2;

    // Does it fit inside the room with bare floor clearance?
    const fitsInRoom = clearanceW >= minBareFloorCm && clearanceL >= minBareFloorCm;

    // Calculate score
    let score = 100;

    // Severe penalty if it exceeds room dimensions or leaves less than minimum bare floor
    if (!fitsInRoom) {
      if (clearanceW < 0 || clearanceL < 0) {
        score -= 200; // Physically does not fit
      } else {
        score -= 80; // Too cramped against walls
      }
    }

    // Distance from ideal target dimensions
    const widthDiff = Math.abs(s.widthCm - targetIdealWidthCm);
    const lengthDiff = Math.abs(s.lengthCm - targetIdealLengthCm);
    score -= (widthDiff / 10) * 1.5;
    score -= (lengthDiff / 10) * 1.2;

    // Room specific rules scoring
    if (roomType === "dining") {
      // Must extend at least 60 cm beyond table on every side
      if (s.widthCm < minViableWidthCm || s.lengthCm < minViableLengthCm) {
        score -= 200; // Violates fundamental dining chair pullout rule
      }
    } else if (roomType === "bedroom" && bedroomPlacement === "under-bed") {
      // Must extend at least 45-60 cm on sides and foot of bed
      if (s.widthCm < minViableWidthCm - 15) {
        score -= 150; // Too narrow for bed sides
      }
    } else if (roomType === "hallway") {
      if (s.isRunner) score += 40;
    }

    // Clearance bare-floor bonus (ideal bare floor is 35-55 cm)
    if (clearanceW >= 35 && clearanceW <= 55 && clearanceL >= 35 && clearanceL <= 60) {
      score += 25;
    }

    // Generate placement note
    let placementNote = "";
    if (roomType === "living") {
      if (livingLayout === "front-legs") {
        placementNote = "Front legs of your seating rest comfortably on the weave with balanced perimeter borders.";
      } else if (livingLayout === "all-on") {
        placementNote = "Entire seating group rests on the rug for a grounded, grand statement.";
      } else {
        placementNote = "Framed cleanly beneath your coffee table without crowding furniture bases.";
      }
    } else if (roomType === "dining") {
      placementNote = "Chairs remain securely on the pile when guests pull them out to dine.";
    } else if (roomType === "bedroom") {
      placementNote =
        bedroomPlacement === "under-bed"
          ? "Extends 18–24 inches around the foot and sides of your bed for warm landings."
          : "Flanks the bedside with comfortable step-down pile.";
    } else if (roomType === "hallway") {
      placementNote = "Elongates the corridor while revealing architectural floor margins.";
    } else {
      placementNote = "Anchors the space with balanced bare-floor breathing room.";
    }

    const cWFt = (clearanceW / CM_PER_FOOT).toFixed(1);
    const cLFt = (clearanceL / CM_PER_FOOT).toFixed(1);

    evaluatedSizes.push({
      size_ft: s.size_ft,
      size_cm: s.size_cm,
      shape: s.shape,
      tier: "best",
      tierLabel: "Best fit",
      tierDescription: "Optimal proportions for your room dimensions & layout",
      widthCm: s.widthCm,
      lengthCm: s.lengthCm,
      roomWidthCm,
      roomLengthCm,
      clearanceWidthCm: Math.max(0, Math.round(clearanceW)),
      clearanceLengthCm: Math.max(0, Math.round(clearanceL)),
      fitsInRoom,
      clearanceWidthFt: `${cWFt} ft (${Math.max(0, Math.round(clearanceW))} cm)`,
      clearanceLengthFt: `${cLFt} ft (${Math.max(0, Math.round(clearanceL))} cm)`,
      matchScore: Math.round(score),
      placementNote,
    });
  }

  // Filter to valid fitting sizes and sort by matchScore descending
  const fittingSizes = evaluatedSizes
    .filter((s) => s.fitsInRoom && s.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  // If no size cleanly fits
  if (fittingSizes.length === 0) {
    const suggestedWCm = Math.max(90, roomWidthCm - 90);
    const suggestedLCm = Math.max(150, roomLengthCm - 90);
    const suggestedWFt = Number((suggestedWCm / CM_PER_FOOT).toFixed(1));
    const suggestedLFt = Number((suggestedLCm / CM_PER_FOOT).toFixed(1));

    return {
      roomType,
      roomLengthCm,
      roomWidthCm,
      bestFit: null,
      cozyFit: null,
      statementFit: null,
      allRecommendations: [],
      noFit: true,
      noFitReason: `Your room (${formatDim(roomWidthCm, unit)} × ${formatDim(
        roomLengthCm,
        unit
      )}) requires non-standard proportions. Our Bhadohi atelier handweaves bespoke custom sizes up to 30 ft with zero custom surcharge.`,
      customSuggestion: {
        suggestedWidthFt: suggestedWFt,
        suggestedLengthFt: suggestedLFt,
        suggestedWidthCm: suggestedWCm,
        suggestedLengthCm: suggestedLCm,
        reason: `A bespoke ${suggestedWFt} × ${suggestedLFt} ft rug provides the ideal 45 cm (18 in) architectural bare-floor clearance on all sides.`,
      },
    };
  }

  // 1. Best fit
  const best = { ...fittingSizes[0] };
  best.tier = "best";
  best.tierLabel = "Best fit";
  best.tierDescription = "Optimal proportions for your room dimensions & layout";

  // Compute area for smaller/larger comparison
  const bestArea = best.widthCm * best.lengthCm;

  // 2. Cozy (one size smaller than best fit)
  const smallerCandidates = fittingSizes
    .filter((s) => s.widthCm * s.lengthCm < bestArea * 0.92)
    .sort((a, b) => b.widthCm * b.lengthCm - a.widthCm * a.lengthCm);

  let cozy: SizeRecommendation | null = null;
  if (smallerCandidates.length > 0) {
    cozy = { ...smallerCandidates[0] };
    cozy.tier = "cozy";
    cozy.tierLabel = "Cozy";
    cozy.tierDescription = "A compact, intimate fit highlighting more exposed floor";
  }

  // 3. Statement (one size larger than best fit, still fitting comfortably)
  const largerCandidates = fittingSizes
    .filter(
      (s) =>
        s.widthCm * s.lengthCm > bestArea * 1.08 &&
        s.clearanceWidthCm >= minBareFloorCm &&
        s.clearanceLengthCm >= minBareFloorCm
    )
    .sort((a, b) => a.widthCm * a.lengthCm - b.widthCm * b.lengthCm);

  let statement: SizeRecommendation | null = null;
  if (largerCandidates.length > 0) {
    statement = { ...largerCandidates[0] };
    statement.tier = "statement";
    statement.tierLabel = "Statement";
    statement.tierDescription = "A grand, expansive foundation filling the room with texture";
  }

  const allRecs: SizeRecommendation[] = [best];
  if (cozy) allRecs.push(cozy);
  if (statement) allRecs.push(statement);

  return {
    roomType,
    roomLengthCm,
    roomWidthCm,
    bestFit: best,
    cozyFit: cozy,
    statementFit: statement,
    allRecommendations: allRecs,
    noFit: false,
  };
}
