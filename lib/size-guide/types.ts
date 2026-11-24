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

export type BedroomBedSize = "king" | "queen" | "single";
export type BedroomPlacement = "under-bed" | "beside-bed";

export type DiningSeats = 4 | 6 | 8;

export type OfficeLayout = "desk-and-chair";
export type KidsLayout = "play-center";

export type RugFitTier = "best" | "cozy" | "statement";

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
  availableSizes: ParsedRugSize[];
  preferredShape?: Shape;
}

export interface SizeRecommendation {
  size_ft: string;
  size_cm: string;
  shape: Shape;
  tier: RugFitTier;
  tierLabel: string; // "Best fit" | "Cozy" | "Statement"
  tierDescription: string;
  widthCm: number;
  lengthCm: number;
  roomWidthCm: number;
  roomLengthCm: number;
  clearanceWidthCm: number; // Bare floor margin on each side (width)
  clearanceLengthCm: number; // Bare floor margin on each end (length)
  fitsInRoom: boolean;
  clearanceWidthFt: string;
  clearanceLengthFt: string;
  matchScore: number;
  placementNote: string;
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
}
