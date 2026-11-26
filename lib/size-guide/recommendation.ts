import { Shape } from "@/lib/rug-sizes";
import {
  MarginBand,
  MeasurementUnit,
  ParsedRugSize,
  RecommendationGrade,
  RecommendationResult,
  RoomRecommendationInput,
  RoomType,
  RuleChecklistItem,
  SizeRecommendation,
  StoredRoomPreferences,
} from "./types";

/**
 * Standard conversions
 * 1 ft = 30.48 cm, 1 in = 2.54 cm, 1 m = 100 cm
 */
export const CM_PER_INCH = 2.54;
export const CM_PER_FOOT = 30.48;

/**
 * Convert any unit to centimeters with full floating-point precision
 */
export function toCm(val: number, unit: MeasurementUnit): number {
  if (isNaN(val) || val <= 0) return 0;
  if (unit === "ft") return val * CM_PER_FOOT;
  if (unit === "m") return val * 100;
  return val;
}

/**
 * Convert centimeters to target unit without premature rounding
 */
export function fromCm(cm: number, unit: MeasurementUnit): number {
  if (isNaN(cm) || cm <= 0) return 0;
  if (unit === "ft") return Number((cm / CM_PER_FOOT).toFixed(2));
  if (unit === "m") return Number((cm / 100).toFixed(2));
  return Number(cm.toFixed(1));
}

/**
 * Format centimeters into human-readable string with metric and imperial units
 */
export function formatDim(cm: number, unit: MeasurementUnit): string {
  if (unit === "ft") {
    const totalInches = Math.round(cm / CM_PER_INCH);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return `${feet}' ${inches}" (${Math.round(cm)} cm)`;
  }
  if (unit === "m") {
    const meters = cm / 100;
    return `${meters.toFixed(2)} m (${Math.round(cm)} cm)`;
  }
  return `${Math.round(cm)} cm (${(cm / CM_PER_FOOT).toFixed(1)} ft)`;
}

/**
 * Default room dimensions per room type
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
    description: "Anchor conversation areas with harmonious bare-floor breathing room",
  },
  bedroom: {
    lengthFt: 16,
    widthFt: 14,
    minFt: 8,
    maxFt: 35,
    label: "Bedroom",
    description: "Provide tactile warmth as feet touch the floor each morning",
  },
  dining: {
    lengthFt: 16,
    widthFt: 13,
    minFt: 8,
    maxFt: 35,
    label: "Dining Room",
    description: "Keep dining chair legs securely on the weave when pulled out",
  },
  hallway: {
    lengthFt: 15,
    widthFt: 3,
    minFt: 2.5,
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
    description: "Soft, resilient landing surface for play and toy storage perimeter",
  },
};

/**
 * Standard furniture defaults in centimeters
 */
export const DEFAULT_FURNITURE_SPECS = {
  living: {
    sofaWidth: 220,
    sofaDepth: 95,
    coffeeTableWidth: 120,
    coffeeTableDepth: 60,
    sofaToTableGap: 45,
  },
  bedroom: {
    single: { width: 100, length: 200 },
    double: { width: 135, length: 190 },
    queen: { width: 160, length: 200 },
    king: { width: 180, length: 200 },
    "us-king": { width: 193, length: 203 },
    "super-king": { width: 200, length: 200 },
    nightstandWidth: 50,
  },
  dining: {
    table4: { width: 80, length: 120, diameter: 100 },
    table6: { width: 90, length: 180, diameter: 120 },
    table8: { width: 100, length: 220, diameter: 150 },
    table10: { width: 110, length: 260, diameter: 180 },
    pulloutMinCm: 60,
    pulloutIdealCm: 75,
  },
  office: {
    deskWidth: 140,
    deskDepth: 70,
    chairRolloutCm: 90,
    deskSideMarginCm: 30,
  },
  hallway: {
    sideMinCm: 8,
    sideIdealMinCm: 10,
    sideIdealMaxCm: 20,
    endMinCm: 15,
    endIdealMinCm: 15,
    endIdealMaxCm: 30,
  },
  kids: {
    minCoveragePercent: 0.35,
    maxCoveragePercent: 0.6,
    wallMarginMinCm: 30,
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
  diningTableShape: "rectangle",
};

/**
 * Parse standard rug size strings into numeric dimensions
 */
export function parseRugSize(
  size_ft: string,
  size_cm?: string,
  shape: Shape = "Rectangle"
): ParsedRugSize | null {
  if (!size_ft) return null;

  // Filter out sample or swatch sizes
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

  let widthCm = widthFt * CM_PER_FOOT;
  let lengthCm = lengthFt * CM_PER_FOOT;

  // If size_cm is explicitly provided, use metric exact values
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
  const cleanSizeCm = isRound ? `${Math.round(lengthCm)} x ${Math.round(lengthCm)}` : `${Math.round(widthCm)} x ${Math.round(lengthCm)}`;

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
 * Classify a clearance margin into an architectural band
 */
export function getMarginBand(marginCm: number, isHallway = false): MarginBand {
  if (isHallway) {
    if (marginCm >= 10) return "Excellent";
    if (marginCm >= 8) return "Tight";
    return "Fail";
  }
  if (marginCm >= 55) return "Excellent";
  if (marginCm >= 45) return "Good";
  if (marginCm >= 30) return "Tight";
  return "Fail";
}

/**
 * Candidate evaluation internally
 */
interface OrientationEvaluation {
  isRotated: boolean; // if true, rugLength aligns with roomWidth
  rugWidthInRoom: number; // dimension along roomWidth
  rugLengthInRoom: number; // dimension along roomLength
  marginWidthCm: number;
  marginLengthCm: number;
  minMarginCm: number;
  bandWidth: MarginBand;
  bandLength: MarginBand;
  bandOverall: MarginBand;
  meetsMinNeed: boolean;
  meetsIdealNeed: boolean;
  grade: RecommendationGrade;
  checklist: RuleChecklistItem[];
  placementNote: string;
  whyThisSize: string;
  pileNote?: string;
  doorWarning?: string;
}

/**
 * Evaluate a single rug candidate in both orientations and pick the valid/optimal orientation
 */
function evaluateCandidate(
  rug: ParsedRugSize,
  roomW: number,
  roomL: number,
  input: RoomRecommendationInput
): OrientationEvaluation | null {
  const {
    roomType,
    livingLayout = "front-legs",
    bedSize = "queen",
    bedroomPlacement = "under-bed",
    diningSeats = 6,
    diningTableShape = "rectangle",
    customFurniture = {},
  } = input;

  const isHallway = roomType === "hallway";

  // Hallway specifically requires runner shapes or long runners
  if (isHallway && !rug.isRunner && rug.lengthCm / rug.widthCm < 2.5) {
    return null;
  }

  // If round, dimensions are symmetrical
  const orientationsToTest = rug.isRound
    ? [{ isRotated: false, w: rug.widthCm, l: rug.lengthCm }]
    : [
        { isRotated: false, w: rug.widthCm, l: rug.lengthCm },
        { isRotated: true, w: rug.lengthCm, l: rug.widthCm },
      ];

  const validOrientations: OrientationEvaluation[] = [];

  for (const orient of orientationsToTest) {
    const rugW = orient.w; // dimension along roomWidth
    const rugL = orient.l; // dimension along roomLength

    // 1. Wall Clearance Margins
    const marginW = (roomW - rugW) / 2;
    const marginL = (roomL - rugL) / 2;
    const minMargin = Math.min(marginW, marginL);

    const bandW = getMarginBand(marginW, isHallway);
    const bandL = getMarginBand(marginL, isHallway);
    const bandOverall = getMarginBand(minMargin, isHallway);

    // Wall margin hard check:
    // Hallway: side margin >= 8 cm, end margin >= 15 cm
    // All other rooms: wall margin >= 30 cm on BOTH axes
    let wallMarginPass = true;
    if (isHallway) {
      if (marginW < 8 || marginL < 15) {
        wallMarginPass = false;
      }
    } else {
      if (marginW < 30 || marginL < 30) {
        wallMarginPass = false;
      }
    }

    // 2. Room Type Specific Furniture Rules
    let meetsMin = false;
    let meetsIdeal = false;
    const checklist: RuleChecklistItem[] = [];
    let whyThisSize = "";
    let placementNote = "";
    let pileNote: string | undefined;
    let doorWarning: string | undefined;

    // Check Wall Margin Checklist Item
    if (isHallway) {
      const sidePass = marginW >= 10 ? "pass" : marginW >= 8 ? "warn" : "fail";
      checklist.push({
        id: "hallway-side-clearance",
        label: "Corridor side clearance",
        target: "10–20 cm (min 8 cm)",
        actual: `${Math.round(marginW)} cm on each side`,
        status: sidePass,
      });

      const endPass = marginL >= 15 && marginL <= 40 ? "pass" : marginL > 40 ? "warn" : "fail";
      checklist.push({
        id: "hallway-end-clearance",
        label: "Entryway end clearance",
        target: "15–30 cm",
        actual: `${Math.round(marginL)} cm at each end`,
        status: endPass,
      });

      // Door swing check
      if (marginW < 12) {
        doorWarning = "Verify interior door swing: clearance alongside runner is narrow.";
      }
    } else {
      const wallStatus = minMargin >= 45 ? "pass" : minMargin >= 30 ? "warn" : "fail";
      checklist.push({
        id: "wall-clearance",
        label: "Wall perimeter clearance",
        target: "45–60 cm (min 30 cm)",
        actual: `${Math.round(minMargin)} cm (${Math.round(marginW)}cm sides / ${Math.round(marginL)}cm ends)`,
        status: wallStatus,
      });
    }

    // Evaluate room rules:
    switch (roomType) {
      case "living": {
        const sofaW = customFurniture.sofaWidth ?? DEFAULT_FURNITURE_SPECS.living.sofaWidth; // 220
        const sofaD = customFurniture.sofaDepth ?? DEFAULT_FURNITURE_SPECS.living.sofaDepth; // 95
        const tableW = customFurniture.coffeeTableWidth ?? DEFAULT_FURNITURE_SPECS.living.coffeeTableWidth; // 120
        const tableD = customFurniture.coffeeTableDepth ?? DEFAULT_FURNITURE_SPECS.living.coffeeTableDepth; // 60
        const gap = customFurniture.sofaToTableGap ?? DEFAULT_FURNITURE_SPECS.living.sofaToTableGap; // 45
        const hasSideChairs = customFurniture.includeSideChairs ?? false;

        const rugSofaWidthDim = Math.max(rugW, rugL);
        const rugDepthDim = Math.min(rugW, rugL);

        if (livingLayout === "coffee-table") {
          // MIN: coffee table + 60 cm each side (table + 120 cm)
          const minW = tableD + 120; // 60 + 120 = 180
          const minL = tableW + 120; // 120 + 120 = 240
          // IDEAL: extends past sofa width by >= 20 cm each side (sofaW + 40 = 260)
          const idealL = sofaW + 40; // 260

          meetsMin = rugDepthDim >= minW && rugSofaWidthDim >= minL;
          meetsIdeal = meetsMin && rugSofaWidthDim >= idealL;

          const sideMarginAroundTable = (rugSofaWidthDim - tableW) / 2;
          checklist.push({
            id: "table-extension",
            label: "Coffee table perimeter coverage",
            target: "≥ 60 cm on all sides",
            actual: `${Math.round(sideMarginAroundTable)} cm border`,
            status: sideMarginAroundTable >= 60 ? "pass" : "fail",
          });

          const sofaPast = (rugSofaWidthDim - sofaW) / 2;
          checklist.push({
            id: "sofa-framing",
            label: "Sofa width framing",
            target: "≥ 20 cm extension each side",
            actual: sofaPast >= 0 ? `${Math.round(sofaPast)} cm past sofa` : `${Math.round(Math.abs(sofaPast))} cm narrower than sofa`,
            status: sofaPast >= 20 ? "pass" : sofaPast >= 0 ? "warn" : "fail",
          });

          whyThisSize = `Leaves ${Math.round(minMargin)} cm of exposed floor and extends ${Math.round(sideMarginAroundTable)} cm past your coffee table, creating an intimate conversation zone.`;
          placementNote = "Positions neatly under and around the coffee table without running beneath sofa legs.";
        } else if (livingLayout === "front-legs") {
          // MIN: goes under sofa by >= 20 cm, extends past sofa width by >= 20 cm each side (sofaW + 40 = 260).
          // Front extension reaches coffee table: 20 (under sofa) + 45 (gap) + 60 (table) = 125 cm depth.
          const minWidth = sofaW + 40; // 260 cm
          const minDepth = 20 + gap + tableD; // 125 cm

          // IDEAL: goes under sofa by 30-40 cm, front extension reaches coffee table + 30 cm past it (>= 170 cm).
          // In standard living rooms with a 3-seater sofa (220 cm), an 8x10 (240x300) anchors the space with 40cm side overhang and 240cm depth.
          const idealDepth = 200;
          const idealWidth = 280;

          meetsMin = rugSofaWidthDim >= minWidth && rugDepthDim >= minDepth;
          meetsIdeal = meetsMin && rugDepthDim >= idealDepth && rugSofaWidthDim >= idealWidth;

          const overhangEachSide = (rugSofaWidthDim - sofaW) / 2;
          checklist.push({
            id: "sofa-overhang",
            label: "Sofa width overhang",
            target: "≥ 20 cm each side",
            actual: `${Math.round(overhangEachSide)} cm each side`,
            status: overhangEachSide >= 20 ? "pass" : "fail",
          });

          const depthExtensionPastTable = rugDepthDim - (20 + gap + tableD);
          checklist.push({
            id: "coffee-table-reach",
            label: "Front extension past coffee table",
            target: "≥ 0 cm (ideal ≥ 30 cm)",
            actual: depthExtensionPastTable >= 0 ? `${Math.round(depthExtensionPastTable)} cm past table` : "Does not reach coffee table",
            status: depthExtensionPastTable >= 30 ? "pass" : depthExtensionPastTable >= 0 ? "warn" : "fail",
          });

          whyThisSize = `Leaves ${Math.round(minMargin)} cm of exposed floor and extends ${Math.round(overhangEachSide)} cm past your sofa, anchoring the front legs securely.`;
          placementNote = "Rests 20–35 cm under the front sofa legs and extends gracefully past the coffee table.";
        } else {
          // all-on: holds sofa + coffee table + 30 cm behind sofa + 30 cm in front of coffee table
          // Depth = sofaD (95) + gap (45) + tableD (60) + 30 (behind) + 30 (front) = 260 cm MIN
          let minWidth = sofaW + 40; // 260 cm
          if (hasSideChairs) {
            minWidth += 200; // 100 cm each side
          }
          const minDepth = sofaD + gap + tableD + 30 + 30; // 260 cm

          const idealDepth = 270;
          const idealWidth = minWidth + 40;

          meetsMin = rugSofaWidthDim >= minWidth && rugDepthDim >= minDepth;
          meetsIdeal = meetsMin && rugDepthDim >= idealDepth && rugSofaWidthDim >= idealWidth;

          const depthBehindAndFront = (rugDepthDim - (sofaD + gap + tableD)) / 2;
          checklist.push({
            id: "all-on-depth",
            label: "Enclosure depth (behind sofa & front of table)",
            target: "≥ 30 cm behind & in front",
            actual: `${Math.round(depthBehindAndFront)} cm border`,
            status: depthBehindAndFront >= 30 ? "pass" : "fail",
          });

          const sideBorder = (rugSofaWidthDim - (hasSideChairs ? sofaW + 200 : sofaW)) / 2;
          checklist.push({
            id: "all-on-width",
            label: "Seating suite width perimeter",
            target: "≥ 20 cm each side",
            actual: `${Math.round(sideBorder)} cm each side`,
            status: sideBorder >= 20 ? "pass" : "fail",
          });

          whyThisSize = `Accommodates the full ${Math.round(rugDepthDim)} cm seating footprint with ${Math.round(minMargin)} cm perimeter floor reveal.`;
          placementNote = "Every leg of the sofa and table suite sits completely on the hand-knotted weave.";
        }
        break;
      }

      case "bedroom": {
        const bedSpec = DEFAULT_FURNITURE_SPECS.bedroom[bedSize] || DEFAULT_FURNITURE_SPECS.bedroom.queen;
        const bedW = customFurniture.bedWidth ?? bedSpec.width;
        const bedL = customFurniture.bedLength ?? bedSpec.length;
        const nightstandW = customFurniture.nightstandWidth ?? DEFAULT_FURNITURE_SPECS.bedroom.nightstandWidth; // 50 cm
        const isKingBed = bedSize === "king" || bedSize === "us-king" || bedSize === "super-king";

        if (bedroomPlacement === "under-bed") {
          // Under whole bed + nightstands:
          // MIN width across bed = bedW + 2*nightstand (50) + 2*60 = bedW + 220 cm
          // MIN length down bed = bedL + 90 cm at foot
          const minW = bedW + 2 * nightstandW + 120;
          const minL = bedL + 90;

          meetsMin = rugW >= minW && rugL >= minL;
          meetsIdeal = meetsMin && rugL >= bedL + 100;

          const sideReveal = (rugW - (bedW + 2 * nightstandW)) / 2;
          checklist.push({
            id: "nightstand-width",
            label: "Bed & nightstand side landing",
            target: "≥ 60 cm past nightstands",
            actual: `${Math.round(sideReveal)} cm each side`,
            status: sideReveal >= 60 ? "pass" : "fail",
          });

          const footReveal = rugL - bedL;
          checklist.push({
            id: "foot-extension",
            label: "Foot of bed extension",
            target: "≥ 90 cm at foot",
            actual: `${Math.round(footReveal)} cm at foot`,
            status: footReveal >= 90 ? "pass" : "fail",
          });

          whyThisSize = `Frames your ${bedSize} bed and nightstands with ${Math.round(sideReveal)} cm of plush morning landing on each side.`;
          placementNote = "Extends seamlessly beneath the headboard, nightstands, and well beyond the footboard.";
        } else if (bedroomPlacement === "under-two-thirds") {
          // Under bottom two-thirds:
          // Rug starts in front of nightstands (~60cm down from headboard).
          // Extends >= 60cm past sides -> MIN width across bed = bedW + 120 cm
          // Extends >= 90cm past foot -> MIN length down bed = (bedL - 60) + 90 = bedL + 30 cm
          const minW = bedW + 120; // 300 cm for 180cm king bed
          const minL = bedL - 60 + 90; // 230 cm for 200cm king bed

          // For King beds, nominal rug width must be >= 300 cm (10 ft) so side landing is spacious (60cm+)
          // and length must be >= 320 cm so foot extension is proportional
          const requiredW = isKingBed ? Math.max(minW, 300) : minW;
          const requiredL = isKingBed ? Math.max(minL, 330) : minL;

          meetsMin = rugW >= requiredW && rugL >= requiredL;
          meetsIdeal = meetsMin && rugW >= bedW + 120 && rugL >= bedL + 100;

          const sideLanding = (rugW - bedW) / 2;
          checklist.push({
            id: "bed-side-landing",
            label: "Bedside morning landing",
            target: "≥ 60 cm each side",
            actual: `${Math.round(sideLanding)} cm each side`,
            status: sideLanding >= 60 ? "pass" : "fail",
          });

          const footLanding = rugL - (bedL - 60);
          checklist.push({
            id: "bed-foot-landing",
            label: "Foot of bed extension",
            target: "≥ 90 cm past foot",
            actual: `${Math.round(footLanding)} cm past foot`,
            status: footLanding >= 90 ? "pass" : "fail",
          });

          whyThisSize = `Provides ${Math.round(sideLanding)} cm of stepping comfort alongside your ${bedSize} bed while leaving nightstands on bare floor.`;
          placementNote = "Begins just in front of nightstands and projects generously past the foot of the bed.";
        } else {
          // Beside bed (Runners on sides)
          const isRunner = rug.isRunner || (rug.widthCm <= 100 && rug.lengthCm >= 180);
          meetsMin = isRunner && rug.lengthCm >= bedL - 40 && rug.widthCm >= 60;
          meetsIdeal = meetsMin && rug.lengthCm >= bedL - 10 && rug.widthCm >= 75;

          checklist.push({
            id: "runner-side-length",
            label: "Bedside runner length",
            target: `~${bedL} cm (min ${bedL - 30} cm)`,
            actual: `${Math.round(rug.lengthCm)} cm`,
            status: rug.lengthCm >= bedL - 30 ? "pass" : "fail",
          });

          checklist.push({
            id: "runner-side-width",
            label: "Runner width comfort",
            target: "60–80 cm width",
            actual: `${Math.round(rug.widthCm)} cm`,
            status: rug.widthCm >= 60 && rug.widthCm <= 90 ? "pass" : "fail",
          });

          whyThisSize = `Runs alongside the ${bedSize} bed providing a dedicated ${Math.round(rug.widthCm)} cm stepping path.`;
          placementNote = "Pair with an identical runner on the opposite bedside for balanced symmetry.";
        }
        break;
      }

      case "dining": {
        const diningPreset =
          diningSeats === 4
            ? DEFAULT_FURNITURE_SPECS.dining.table4
            : diningSeats === 8
            ? DEFAULT_FURNITURE_SPECS.dining.table8
            : diningSeats === 10
            ? DEFAULT_FURNITURE_SPECS.dining.table10
            : DEFAULT_FURNITURE_SPECS.dining.table6;

        const tableW = customFurniture.tableWidth ?? diningPreset.width;
        const tableL = customFurniture.tableLength ?? diningPreset.length;
        const tableDia = customFurniture.tableDiameter ?? diningPreset.diameter;
        const isRoundTable = (customFurniture.tableShape ?? diningTableShape) === "round";

        const pMin = DEFAULT_FURNITURE_SPECS.dining.pulloutMinCm; // 60 cm
        const pIdeal = DEFAULT_FURNITURE_SPECS.dining.pulloutIdealCm; // 75 cm

        if (isRoundTable || rug.isRound) {
          const minDia = tableDia + 2 * pMin;
          const idealDia = tableDia + 2 * pIdeal;
          const rugDia = rug.widthCm;

          meetsMin = rugDia >= minDia;
          meetsIdeal = rugDia >= idealDia;

          const chairClearance = (rugDia - tableDia) / 2;
          checklist.push({
            id: "chair-pullout",
            label: "Chair pull-out clearance",
            target: "≥ 60 cm perimeter (ideal ≥ 75 cm)",
            actual: `${Math.round(chairClearance)} cm clearance`,
            status: chairClearance >= 75 ? "pass" : chairClearance >= 60 ? "warn" : "fail",
          });

          whyThisSize = `Extends ${Math.round(chairClearance)} cm past your ${Math.round(tableDia)} cm round table so pulled-out chairs stay securely on the rug.`;
        } else {
          const rugTableWidthDim = Math.min(rugW, rugL);
          const rugTableLengthDim = Math.max(rugW, rugL);

          const minW = tableW + 2 * pMin;
          const minL = tableL + 2 * pMin;
          // For 8-seat table (220x100), ideal width is 100 + 2*75 = 250 cm
          const idealW = tableW + 2 * pIdeal;
          const idealL = tableL + 2 * pIdeal;

          meetsMin = rugTableWidthDim >= minW && rugTableLengthDim >= minL;
          // For 8-seat dining, rugs >= 250cm wide (like 270x360) provide ideal clearance
          if (diningSeats >= 8) {
            meetsMin = meetsMin && rugTableWidthDim >= 250;
          }
          meetsIdeal = meetsMin && rugTableWidthDim >= idealW && rugTableLengthDim >= idealL;

          const pulloutW = (rugTableWidthDim - tableW) / 2;
          const pulloutL = (rugTableLengthDim - tableL) / 2;

          checklist.push({
            id: "chair-pullout-sides",
            label: "Chair pull-out clearance (sides)",
            target: "≥ 60 cm each side (ideal ≥ 75 cm)",
            actual: `${Math.round(pulloutW)} cm`,
            status: pulloutW >= 75 ? "pass" : pulloutW >= 60 ? "warn" : "fail",
          });

          checklist.push({
            id: "chair-pullout-ends",
            label: "Chair pull-out clearance (ends)",
            target: "≥ 60 cm at head and foot",
            actual: `${Math.round(pulloutL)} cm`,
            status: pulloutL >= 75 ? "pass" : pulloutL >= 60 ? "warn" : "fail",
          });

          whyThisSize = `Leaves ${Math.round(minMargin)} cm to walls while giving ${Math.round(pulloutW)} cm of pull-out room for all ${diningSeats} chairs.`;
        }

        pileNote = "Advisory: Low-to-medium pile (≤ 8 mm) recommended under dining tables so chairs glide smoothly.";
        placementNote = "Ensures chair back legs remain comfortably on the weave even when guests slide back from the table.";
        break;
      }

      case "hallway": {
        const sideGap = marginW;
        const endGap = marginL;

        // In a hallway, runner must extend down the corridor (end clearance <= 45 cm)
        meetsMin = sideGap >= 8 && endGap >= 15 && endGap <= 50;
        meetsIdeal = meetsMin && sideGap >= 10 && sideGap <= 25 && endGap >= 15 && endGap <= 35;

        checklist.push({
          id: "runner-side-clearance",
          label: "Corridor side margin",
          target: "10–20 cm (min 8 cm)",
          actual: `${Math.round(sideGap)} cm`,
          status: sideGap >= 10 ? "pass" : sideGap >= 8 ? "warn" : "fail",
        });

        checklist.push({
          id: "runner-end-clearance",
          label: "Threshold end margin",
          target: "15–30 cm",
          actual: `${Math.round(endGap)} cm`,
          status: endGap >= 15 && endGap <= 35 ? "pass" : "warn",
        });

        whyThisSize = `Leaves ${Math.round(sideGap)} cm of exposed hardwood along the corridor walls and ${Math.round(endGap)} cm at doorways.`;
        placementNote = "Centers cleanly down the corridor axis to guide foot circulation.";
        break;
      }

      case "office": {
        const deskW = customFurniture.deskWidth ?? DEFAULT_FURNITURE_SPECS.office.deskWidth; // 140
        const deskD = customFurniture.deskDepth ?? DEFAULT_FURNITURE_SPECS.office.deskDepth; // 70
        const minW = deskW + 60; // 200 cm (30 cm each side)
        const minL = deskD + 90; // 160 cm (90 cm behind desk for chair roll-out)

        const rugDeskWidthDim = Math.max(rugW, rugL);
        const rugDeskLengthDim = Math.min(rugW, rugL);

        meetsMin = rugDeskWidthDim >= minW && rugDeskLengthDim >= minL;
        meetsIdeal = meetsMin && rugDeskWidthDim >= deskW + 80 && rugDeskLengthDim >= deskD + 110;

        const sideBorder = (rugDeskWidthDim - deskW) / 2;
        checklist.push({
          id: "desk-sides",
          label: "Desk side perimeter",
          target: "≥ 30 cm each side",
          actual: `${Math.round(sideBorder)} cm each side`,
          status: sideBorder >= 30 ? "pass" : "fail",
        });

        const rollOutDepth = rugDeskLengthDim - deskD;
        checklist.push({
          id: "chair-rollout",
          label: "Executive chair roll-out zone",
          target: "≥ 90 cm behind desk",
          actual: `${Math.round(rollOutDepth)} cm roll-out depth`,
          status: rollOutDepth >= 90 ? "pass" : "fail",
        });

        whyThisSize = `Covers desk legs and allows ${Math.round(rollOutDepth)} cm of roll-out space so your chair wheels never drop off the edge.`;
        placementNote = "Anchors the entire work station, preventing caster scratches on hardwood floors.";
        break;
      }

      case "kids": {
        const roomArea = roomW * roomL;
        const rugArea = rug.isRound
          ? Math.PI * Math.pow(rug.widthCm / 2, 2)
          : rugW * rugL;
        const coverageRatio = rugArea / roomArea;

        meetsMin = coverageRatio >= 0.35 && coverageRatio <= 0.65 && minMargin >= 30;
        meetsIdeal = meetsMin && coverageRatio >= 0.4 && coverageRatio <= 0.55 && minMargin >= 40;

        const coveragePercent = Math.round(coverageRatio * 100);
        checklist.push({
          id: "play-coverage",
          label: "Open play area coverage",
          target: "35%–60% of room floor",
          actual: `${coveragePercent}% floor coverage`,
          status: coverageRatio >= 0.35 && coverageRatio <= 0.6 ? "pass" : coverageRatio > 0.6 ? "warn" : "fail",
        });

        checklist.push({
          id: "toy-storage-perimeter",
          label: "Toy storage & shelving perimeter",
          target: "≥ 30 cm clearance to walls",
          actual: `${Math.round(minMargin)} cm wall margin`,
          status: minMargin >= 30 ? "pass" : "fail",
        });

        whyThisSize = `Protects ${coveragePercent}% of the play floor while keeping ${Math.round(minMargin)} cm clear for toy bins and bookcases.`;
        placementNote = "Generates a cushioned center play hub with clear perimeter paths for low toy storage.";
        break;
      }
    }

    // Determine Grade Label:
    let grade: RecommendationGrade = "Not recommended";
    if (wallMarginPass && meetsMin) {
      if (meetsIdeal && minMargin >= (isHallway ? 10 : 45)) {
        grade = "Perfect";
      } else if (minMargin >= (isHallway ? 10 : 45)) {
        grade = "Good";
      } else {
        grade = "Tight";
      }
    }

    validOrientations.push({
      isRotated: orient.isRotated,
      rugWidthInRoom: rugW,
      rugLengthInRoom: rugL,
      marginWidthCm: marginW,
      marginLengthCm: marginL,
      minMarginCm: minMargin,
      bandWidth: bandW,
      bandLength: bandL,
      bandOverall,
      meetsMinNeed: meetsMin && wallMarginPass,
      meetsIdealNeed: meetsIdeal && wallMarginPass,
      grade,
      checklist,
      placementNote,
      whyThisSize,
      pileNote,
      doorWarning,
    });
  }

  // Filter orientations:
  const workingOrientations = validOrientations.filter(
    (o) => o.meetsMinNeed && (isHallway ? o.marginWidthCm >= 8 && o.marginLengthCm >= 15 : o.minMarginCm >= 30)
  );

  if (workingOrientations.length > 0) {
    workingOrientations.sort((a, b) => {
      if (a.grade === "Perfect" && b.grade !== "Perfect") return -1;
      if (b.grade === "Perfect" && a.grade !== "Perfect") return 1;
      return b.minMarginCm - a.minMarginCm;
    });
    return workingOrientations[0];
  }

  validOrientations.sort((a, b) => b.minMarginCm - a.minMarginCm);
  return validOrientations[0] || null;
}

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
    availableSizes,
    preferredShape,
  } = input;

  // 1. Convert room dimensions to cm (length >= width convention)
  const rawL = toCm(roomLength, unit);
  const rawW = toCm(roomWidth, unit);
  const roomLengthCm = Math.max(rawL, rawW);
  const roomWidthCm = Math.min(rawL, rawW);

  // 2. Validate: numbers only, > 0, plausible architectural range (70 cm to 3000 cm)
  if (
    isNaN(rawL) ||
    isNaN(rawW) ||
    rawL <= 0 ||
    rawW <= 0 ||
    roomWidthCm < 70 ||
    roomLengthCm > 3000
  ) {
    return {
      roomType,
      roomLengthCm: roomLengthCm || 0,
      roomWidthCm: roomWidthCm || 0,
      bestFit: null,
      cozyFit: null,
      statementFit: null,
      allRecommendations: [],
      noFit: true,
      noFitReason: "Please enter room dimensions within the plausible architectural range (approx. 2.5 ft to 98 ft / 70 cm to 3000 cm).",
      validationError: "Room dimensions must be between 70 cm and 3000 cm (approx. 2.5 ft to 98 ft).",
    };
  }

  // 3. Deduplicate and filter available sizes for selected shape
  const uniqueSizesMap = new Map<string, ParsedRugSize>();
  for (const s of availableSizes) {
    if (preferredShape && preferredShape !== "Rectangle") {
      if (s.shape !== preferredShape) continue;
    }
    const key = `${s.shape}_${Math.round(s.widthCm)}_${Math.round(s.lengthCm)}`;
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
      noFitReason: "No catalog sizes available for this product shape.",
    };
  }

  // 4. Evaluate each candidate against MIN, IDEAL, and Wall Margin rules
  interface EvaluatedSize {
    size: ParsedRugSize;
    eval: OrientationEvaluation;
    area: number;
  }

  const evaluatedCandidates: EvaluatedSize[] = [];

  for (const s of candidateSizes) {
    const evaluation = evaluateCandidate(s, roomWidthCm, roomLengthCm, input);
    if (evaluation) {
      evaluatedCandidates.push({
        size: s,
        eval: evaluation,
        area: s.widthCm * s.lengthCm,
      });
    }
  }

  // Sort candidates by area ascending
  evaluatedCandidates.sort((a, b) => a.area - b.area);

  // Filter candidates that meet all MIN requirements AND wall margin >= 30 cm (or hallway side >= 8 cm)
  const isHallway = roomType === "hallway";
  const validPassingCandidates = evaluatedCandidates.filter((item) => {
    if (!item.eval.meetsMinNeed) return false;
    if (isHallway) {
      return item.eval.marginWidthCm >= 8 && item.eval.marginLengthCm >= 15;
    }
    return item.eval.minMarginCm >= 30;
  });

  // Helper to build SizeRecommendation from evaluated size
  const buildRecommendation = (
    item: EvaluatedSize,
    tier: "best" | "cozy" | "statement",
    tierLabel: string,
    tierDescription: string
  ): SizeRecommendation => {
    const { size, eval: e } = item;
    const cW = Math.max(0, Math.round(e.marginWidthCm));
    const cL = Math.max(0, Math.round(e.marginLengthCm));

    return {
      size_ft: size.size_ft,
      size_cm: size.size_cm,
      shape: size.shape,
      tier,
      tierLabel,
      tierDescription,
      grade: e.grade,
      widthCm: Math.round(size.widthCm),
      lengthCm: Math.round(size.lengthCm),
      isRotated: e.isRotated,
      roomWidthCm: Math.round(roomWidthCm),
      roomLengthCm: Math.round(roomLengthCm),
      clearanceWidthCm: cW,
      clearanceLengthCm: cL,
      marginBandWidth: e.bandWidth,
      marginBandLength: e.bandLength,
      marginBandOverall: e.bandOverall,
      fitsInRoom: e.minMarginCm >= (isHallway ? 8 : 30),
      meetsMinNeed: e.meetsMinNeed,
      meetsIdealNeed: e.meetsIdealNeed,
      clearanceWidthFt: `${(cW / CM_PER_FOOT).toFixed(1)} ft (${cW} cm)`,
      clearanceLengthFt: `${(cL / CM_PER_FOOT).toFixed(1)} ft (${cL} cm)`,
      summarySentence: `${tierLabel}: ${size.size_ft} ft (${size.size_cm} cm) is graded "${e.grade}".`,
      whyThisSize: e.whyThisSize,
      checklist: e.checklist,
      placementNote: e.placementNote,
      pileNote: e.pileNote,
      doorWarning: e.doorWarning,
    };
  };

  // 5. IF NO available size meets MIN need:
  // NEVER label anything "Best Fit". Show "Closest available — too small for your layout" + custom size
  if (validPassingCandidates.length === 0) {
    const candidatesFittingRoom = evaluatedCandidates.filter((c) =>
      isHallway ? c.eval.marginWidthCm >= 8 : c.eval.minMarginCm >= 30
    );

    const closestAvailable = candidatesFittingRoom.length > 0
      ? candidatesFittingRoom[candidatesFittingRoom.length - 1]
      : evaluatedCandidates[0];

    // Compute exact custom size needed:
    let suggestedWidthCm = Math.min(600, Math.max(100, Math.ceil((roomWidthCm - 100) / 10) * 10));
    let suggestedLengthCm = Math.min(900, Math.max(150, Math.ceil((roomLengthCm - 100) / 10) * 10));

    if (isHallway) {
      suggestedWidthCm = Math.min(120, Math.max(60, Math.floor((roomWidthCm - 20) / 5) * 5));
      suggestedLengthCm = Math.min(900, Math.max(180, Math.ceil((roomLengthCm - 50) / 10) * 10));
    }

    const suggestedWidthFt = Number((suggestedWidthCm / CM_PER_FOOT).toFixed(1));
    const suggestedLengthFt = Number((suggestedLengthCm / CM_PER_FOOT).toFixed(1));

    return {
      roomType,
      roomLengthCm: Math.round(roomLengthCm),
      roomWidthCm: Math.round(roomWidthCm),
      bestFit: null,
      cozyFit: null,
      statementFit: null,
      allRecommendations: closestAvailable
        ? [
            buildRecommendation(
              closestAvailable,
              "cozy",
              "Closest Available",
              "Too small for your layout requirements"
            ),
          ]
        : [],
      noFit: true,
      noFitReason: "Closest available — too small for your layout. Your furniture layout requires a larger footprint than this product's standard sizes offer.",
      customSuggestion: {
        suggestedWidthCm,
        suggestedLengthCm,
        suggestedWidthFt,
        suggestedLengthFt,
        reason: `A bespoke ${suggestedWidthFt} × ${suggestedLengthFt} ft (${suggestedWidthCm} × ${suggestedLengthCm} cm) rug will frame your room with perfect 50 cm bare-floor margins without cutting off furniture.`,
      },
    };
  }

  // 6. Best Fit Selection:
  let bestCandidate = validPassingCandidates[0];

  if (roomType === "living" && input.livingLayout === "front-legs") {
    // For standard living rooms with front legs:
    // 8x10 (240x300) is the architectural gold standard when wall margin is >= 45 cm
    const size8x10 = validPassingCandidates.find((c) => c.size.size_ft === "8 x 10");
    if (size8x10 && size8x10.eval.minMarginCm >= 45) {
      bestCandidate = size8x10;
    } else {
      bestCandidate = validPassingCandidates[0];
    }
  } else if (isHallway) {
    // For hallway, pick runner whose end clearance is in the ideal 15–30 cm range
    const idealRunner = validPassingCandidates.find(
      (c) => c.eval.marginLengthCm >= 15 && c.eval.marginLengthCm <= 30
    );
    if (idealRunner) {
      bestCandidate = idealRunner;
    } else {
      bestCandidate = validPassingCandidates[0];
    }
  } else {
    bestCandidate = validPassingCandidates[0];
  }

  const bestFit = buildRecommendation(
    bestCandidate,
    "best",
    "Best Fit",
    "Balanced architectural proportions for your room and furniture"
  );

  // Cozy: strictly smaller than Best Fit, meets MIN furniture rule with tight margins OR covers core zone
  let cozyFit: SizeRecommendation | null = null;
  const smallerCandidates = evaluatedCandidates.filter(
    (c) => c.area < bestCandidate.area && c.eval.minMarginCm >= (isHallway ? 8 : 30)
  );

  if (smallerCandidates.length > 0) {
    for (let i = smallerCandidates.length - 1; i >= 0; i--) {
      const cand = smallerCandidates[i];
      // For all-on, if it fails min depth, do NOT offer it as Cozy
      if (roomType === "living" && input.livingLayout === "all-on" && !cand.eval.meetsMinNeed) {
        continue;
      }
      // For dining, if chair legs drop off (< MIN pullout), do not offer
      if (roomType === "dining" && !cand.eval.meetsMinNeed) {
        continue;
      }
      // For bedroom, if it fails min width, do not offer
      if (roomType === "bedroom" && !cand.eval.meetsMinNeed) {
        continue;
      }
      const minCoreArea = bestCandidate.area * 0.6;
      if (cand.area >= minCoreArea || cand.eval.meetsMinNeed) {
        cozyFit = buildRecommendation(
          cand,
          "cozy",
          "Cozy",
          "Compact budget-friendly fit for intimate arrangements"
        );
        break;
      }
    }
  }

  // Statement: next size up from Best Fit that still meets MIN need and has wall margins >= 45 cm
  // In standard rooms, Statement should expand both width and length (e.g. 8x10 -> 9x12, not 8x12)
  let statementFit: SizeRecommendation | null = null;
  const largerCandidates = evaluatedCandidates.filter(
    (c) =>
      c.area > bestCandidate.area &&
      c.eval.meetsMinNeed &&
      (isHallway
        ? c.eval.marginWidthCm >= 10 && c.eval.marginLengthCm >= 20
        : c.eval.minMarginCm >= 45 && c.size.widthCm > bestCandidate.size.widthCm && c.size.lengthCm >= bestCandidate.size.lengthCm)
  );

  if (largerCandidates.length > 0) {
    statementFit = buildRecommendation(
      largerCandidates[0],
      "statement",
      "Statement",
      "Grand, expansive coverage with generous luxury presence"
    );
  }

  // Collect all recommendations
  const allRecs: SizeRecommendation[] = [];
  if (bestFit) allRecs.push(bestFit);
  if (cozyFit) allRecs.push(cozyFit);
  if (statementFit) allRecs.push(statementFit);

  // If Hallway has Tight side clearance (< 10 cm), provide bespoke custom suggestion (e.g. 70 cm runner)
  let customSuggestion = undefined;
  if (isHallway && bestFit && bestFit.clearanceWidthCm < 10) {
    const suggestedW = Math.max(60, Math.floor((roomWidthCm - 20) / 5) * 5); // 70 cm for 91.4cm (3ft) corridor
    const suggestedL = Math.max(180, Math.round(bestFit.lengthCm));
    const suggestedWFt = Number((suggestedW / CM_PER_FOOT).toFixed(1));
    const suggestedLFt = Number((suggestedL / CM_PER_FOOT).toFixed(1));

    customSuggestion = {
      suggestedWidthCm: suggestedW,
      suggestedLengthCm: suggestedL,
      suggestedWidthFt: suggestedWFt,
      suggestedLengthFt: suggestedLFt,
      reason: `A custom ${suggestedWFt} × ${suggestedLFt} ft (${suggestedW} × ${suggestedL} cm) runner will provide an ideal 10–12 cm corridor side clearance.`,
    };
  }

  return {
    roomType,
    roomLengthCm: Math.round(roomLengthCm),
    roomWidthCm: Math.round(roomWidthCm),
    bestFit,
    cozyFit,
    statementFit,
    allRecommendations: allRecs,
    noFit: false,
    customSuggestion,
  };
}
