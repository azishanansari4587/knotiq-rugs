export type { Shape } from "@/lib/rug-sizes";
import type { Shape } from "@/lib/rug-sizes";

export type RoomType =
  | "living"
  | "bedroom"
  | "dining"
  | "hallway"
  | "office"
  | "kids";

export type MeasurementUnit = "ft" | "cm" | "m";

export type LivingLayout = "front-legs" | "all-on" | "coffee-table";

export type BedroomBedSize =
  | "single"
  | "double"
  | "queen"
  | "king"
  | "us-king"
  | "super-king";

export type BedroomPlacement = "under-bed" | "under-two-thirds" | "beside-bed";

export type DiningSeats = 4 | 6 | 8 | 10;
export type DiningTableShape = "rectangle" | "round";

export type OfficeLayout = "desk-and-chair";
export type KidsLayout = "play-center";

export type RugFitTier = "best" | "cozy" | "statement";

export type RecommendationGrade =
  | "Perfect"
  | "Good"
  | "Tight"
  | "Not recommended";

export type MarginBand = "Excellent" | "Good" | "Tight" | "Fail";

export interface RuleChecklistItem {
  id: string;
  label: string;
  target: string;
  actual: string;
  status: "pass" | "warn" | "fail";
  description?: string;
}

export interface CustomFurnitureSizes {
  // Living
  sofaWidth?: number; // default 220 cm
  sofaDepth?: number; // default 95 cm
  coffeeTableWidth?: number; // default 120 cm
  coffeeTableDepth?: number; // default 60 cm
  sofaToTableGap?: number; // default 45 cm
  includeSideChairs?: boolean; // add 100cm each side (+200cm total width)

  // Bedroom
  bedWidth?: number; // defaults based on BedSize
  bedLength?: number;
  nightstandWidth?: number; // default 50 cm each side

  // Dining
  tableWidth?: number; // defaults based on seats
  tableLength?: number;
  tableDiameter?: number;
  tableShape?: DiningTableShape;

  // Office
  deskWidth?: number; // default 140 cm
  deskDepth?: number; // default 70 cm

  // Kids
  playCoveragePercent?: number; // 35 - 60%
}

export interface ParsedRugSize {
  size_ft: string;
  size_cm: string;
  shape: Shape;
  widthCm: number;
  lengthCm: number;
  widthFt: number;
  lengthFt: number;
  isRound: boolean;
  isRunner: boolean;
}

export interface RoomRecommendationInput {
  roomType: RoomType;
  roomLength: number; // in current unit
  roomWidth: number; // in current unit
  unit: MeasurementUnit;
  livingLayout?: LivingLayout;
  bedSize?: BedroomBedSize;
  bedroomPlacement?: BedroomPlacement;
  diningSeats?: DiningSeats;
  diningTableShape?: DiningTableShape;
  availableSizes: ParsedRugSize[];
  preferredShape?: Shape;
  customFurniture?: CustomFurnitureSizes;
}

export interface SizeRecommendation {
  size_ft: string;
  size_cm: string;
  shape: Shape;
  tier: RugFitTier;
  tierLabel: string; // "Best fit" | "Cozy" | "Statement"
  tierDescription: string;
  grade: RecommendationGrade;
  widthCm: number;
  lengthCm: number;
  isRotated: boolean; // true if oriented length along room width
  roomWidthCm: number;
  roomLengthCm: number;
  clearanceWidthCm: number; // Bare floor margin on each side (width)
  clearanceLengthCm: number; // Bare floor margin on each end (length)
  marginBandWidth: MarginBand;
  marginBandLength: MarginBand;
  marginBandOverall: MarginBand;
  fitsInRoom: boolean;
  meetsMinNeed: boolean;
  meetsIdealNeed: boolean;
  clearanceWidthFt: string;
  clearanceLengthFt: string;
  summarySentence: string;
  whyThisSize: string;
  checklist: RuleChecklistItem[];
  placementNote: string;
  pileNote?: string;
  doorWarning?: string;
}

export interface CustomSizeSuggestion {
  suggestedWidthFt: number;
  suggestedLengthFt: number;
  suggestedWidthCm: number;
  suggestedLengthCm: number;
  reason: string;
}

export interface RecommendationResult {
  roomType: RoomType;
  roomLengthCm: number;
  roomWidthCm: number;
  bestFit: SizeRecommendation | null;
  cozyFit: SizeRecommendation | null;
  statementFit: SizeRecommendation | null;
  allRecommendations: SizeRecommendation[];
  noFit: boolean;
  noFitReason?: string;
  customSuggestion?: CustomSizeSuggestion;
  validationError?: string;
}

export interface StoredRoomPreferences {
  roomType: RoomType;
  roomLength: number;
  roomWidth: number;
  unit: MeasurementUnit;
  livingLayout: LivingLayout;
  bedSize: BedroomBedSize;
  bedroomPlacement: BedroomPlacement;
  diningSeats: DiningSeats;
  diningTableShape?: DiningTableShape;
  customFurniture?: CustomFurnitureSizes;
}
