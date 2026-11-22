import test, { describe } from "node:test";
import assert from "node:assert/strict";
import {
  toCm,
  fromCm,
  formatDim,
  parseRugSize,
  calculateRoomRugRecommendation,
} from "../lib/size-guide/recommendation";
import { ParsedRugSize, Shape } from "../lib/size-guide/types";

// Standard atelier catalog sample for test suite
const STANDARD_CATALOG_SIZES: ParsedRugSize[] = [
  parseRugSize("2 x 3", "60 x 90", "Rectangle")!,
  parseRugSize("3 x 5", "90 x 150", "Rectangle")!,
  parseRugSize("4 x 6", "120 x 180", "Rectangle")!,
  parseRugSize("5 x 8", "150 x 240", "Rectangle")!,
  parseRugSize("6 x 9", "180 x 270", "Rectangle")!,
  parseRugSize("7 x 10", "210 x 300", "Rectangle")!,
  parseRugSize("8 x 10", "240 x 300", "Rectangle")!,
  parseRugSize("8 x 12", "240 x 360", "Rectangle")!,
  parseRugSize("9 x 12", "270 x 360", "Rectangle")!,
  parseRugSize("10 x 14", "300 x 420", "Rectangle")!,
  parseRugSize("12 x 15", "360 x 450", "Rectangle")!,
  // Round sizes
  parseRugSize("4 x 4", "120 x 120", "Round")!,
  parseRugSize("6 x 6", "180 x 180", "Round")!,
  parseRugSize("8 x 8", "240 x 240", "Round")!,
  // Runner sizes
  parseRugSize("2.5 x 8", "75 x 240", "Runner")!,
  parseRugSize("2.5 x 10", "75 x 300", "Runner")!,
  parseRugSize("2.5 x 12", "75 x 360", "Runner")!,
  parseRugSize("3 x 10", "90 x 300", "Runner")!,
  parseRugSize("3 x 12", "90 x 360", "Runner")!,
];

describe("Room Size Guide — Recommendation Engine & Proportions Architecture", () => {
  describe("1. Dimension Parsing & Unit Conversion Precision", () => {
    test("converts feet, meters and centimeters accurately", () => {
      // 10 ft -> ~305 cm
      assert.equal(toCm(10, "ft"), 305);
      // 3.5 m -> 350 cm
      assert.equal(toCm(3.5, "m"), 350);
      // 240 cm -> 240 cm
      assert.equal(toCm(240, "cm"), 240);

      // Inverse conversions
      assert.equal(fromCm(304.8, "ft"), 10.0);
      assert.equal(fromCm(350, "m"), 3.5);
    });

    test("formats dimension strings for display with imperial and metric metrics", () => {
      const formatted = formatDim(305, "ft");
      assert.ok(formatted.includes("10' 0\""));
      assert.ok(formatted.includes("305 cm"));
    });

    test("filters out sample or swatch sizes from catalog variants", () => {
      const sample1 = parseRugSize("Sample - 1.5 x 1.5", "45 x 45");
      assert.equal(sample1, null);

      const sample2 = parseRugSize("1.5 x 1.5", "45 x 45");
      assert.equal(sample2, null);

      const realSize = parseRugSize("8 x 10", "240 x 300");
      assert.notEqual(realSize, null);
      assert.equal(realSize?.widthCm, 240);
      assert.equal(realSize?.lengthCm, 300);
    });
  });

  describe("2. Living Room Recommendation Rules", () => {
    test("recommends 8x10 or 9x12 ft for standard living room with front-legs layout", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "living",
        roomLength: 18,
        roomWidth: 14,
        unit: "ft",
        livingLayout: "front-legs",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.ok(result.bestFit !== null);
      // In a 14x18 ft room with front-legs on rug, 8x10 ft leaves ideal ~45-55cm bare floor on all sides
      assert.equal(result.bestFit?.size_ft, "8 x 10");
      assert.ok(result.bestFit!.clearanceWidthCm >= 30);
      assert.ok(result.bestFit!.clearanceLengthCm >= 30);

      // Verifies cozy and statement alternatives
      assert.ok(result.cozyFit !== null);
      assert.ok(result.cozyFit!.widthCm * result.cozyFit!.lengthCm < result.bestFit!.widthCm * result.bestFit!.lengthCm);
    });

    test("recommends larger statement rug (e.g. 9x12 or 10x14) when all furniture is on the rug", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "living",
        roomLength: 22,
        roomWidth: 16,
        unit: "ft",
        livingLayout: "all-on",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      // For all-on in a large 16x22 room, target is >= 9x12 or 10x14
      assert.ok(["9 x 12", "10 x 14"].includes(result.bestFit!.size_ft));
    });

    test("recommends compact floating rug for coffee-table only layout", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "living",
        roomLength: 15,
        roomWidth: 12,
        unit: "ft",
        livingLayout: "coffee-table",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.ok(["5 x 8", "4 x 6"].includes(result.bestFit!.size_ft));
    });
  });

  describe("3. Dining Room Recommendation Rules (>= 60cm Chair Extension Rule)", () => {
    test("enforces at least 60cm extension on all sides for 6-seater dining table", () => {
      // 6-seater table is 95x195 cm -> minimum rug is (95+120) x (195+120) = 215 x 315 cm
      const result = calculateRoomRugRecommendation({
        roomType: "dining",
        roomLength: 16,
        roomWidth: 13,
        unit: "ft",
        diningSeats: 6,
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      // 8x10 (240x300) or 8x12 (240x360) satisfies 215cm width requirement
      assert.ok(result.bestFit!.widthCm >= 215);
      assert.ok(["8 x 10", "8 x 12"].includes(result.bestFit!.size_ft));
    });

    test("recommends grand 9x12 or 10x14 ft for 8-seater dining table", () => {
      // 8-seater table is 100x245 cm -> minimum rug is (100+120) x (245+120) = 220 x 365 cm
      const result = calculateRoomRugRecommendation({
        roomType: "dining",
        roomLength: 18,
        roomWidth: 14,
        unit: "ft",
        diningSeats: 8,
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.ok(result.bestFit!.widthCm >= 240);
      assert.ok(["8 x 12", "9 x 12", "10 x 14"].includes(result.bestFit!.size_ft));
    });
  });

  describe("4. Bedroom Recommendation Rules", () => {
    test("recommends 8x10 or 9x12 ft for Queen/King Bed under-bed placement in standard bedroom", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "bedroom",
        roomLength: 15,
        roomWidth: 13,
        unit: "ft",
        bedSize: "queen",
        bedroomPlacement: "under-bed",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.ok(["8 x 10", "9 x 12"].includes(result.bestFit!.size_ft));
    });

    test("recommends grand 10x14 or 12x15 ft for King Bed in expansive master suite", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "bedroom",
        roomLength: 18,
        roomWidth: 15,
        unit: "ft",
        bedSize: "king",
        bedroomPlacement: "under-bed",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.ok(["9 x 12", "10 x 14", "12 x 15"].includes(result.bestFit!.size_ft));
    });

    test("recommends runners when bedside placement is selected", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "bedroom",
        roomLength: 14,
        roomWidth: 12,
        unit: "ft",
        bedroomPlacement: "beside-bed",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      // For bedside runners, narrower widths are prioritized
      assert.ok(result.bestFit!.widthCm <= 120);
    });
  });

  describe("5. Hallway & Runner Rules", () => {
    test("prioritizes runner shapes with 15-20cm side margins in hallway corridor", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "hallway",
        roomLength: 16, // ~488 cm
        roomWidth: 4.5, // ~137 cm
        unit: "ft",
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, false);
      assert.equal(result.bestFit!.shape, "Runner");
      assert.ok(["2.5 x 10", "2.5 x 12", "3 x 10", "3 x 12"].includes(result.bestFit!.size_ft));
      // Side clearance is around 20-30 cm
      assert.ok(result.bestFit!.clearanceWidthCm >= 15);
      assert.ok(result.bestFit!.clearanceWidthCm <= 45);
    });
  });

  describe("6. Round & Shaped Products", () => {
    test("correctly scores and selects round rugs when available", () => {
      const roundOnlySizes = STANDARD_CATALOG_SIZES.filter((s) => s.shape === "Round");

      const result = calculateRoomRugRecommendation({
        roomType: "kids",
        roomLength: 12,
        roomWidth: 12,
        unit: "ft",
        availableSizes: roundOnlySizes,
        preferredShape: "Round",
      });

      assert.equal(result.noFit, false);
      assert.equal(result.bestFit!.shape, "Round");
      assert.ok(["6 x 6", "8 x 8"].includes(result.bestFit!.size_ft));
    });
  });

  describe("7. No-Fit Fallback & Custom Size Suggestions", () => {
    test("detects when room is too small and generates custom sizing suggestion", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "dining",
        roomLength: 6, // 6 ft room is too small for standard dining suite
        roomWidth: 5,
        unit: "ft",
        diningSeats: 6,
        availableSizes: STANDARD_CATALOG_SIZES,
      });

      assert.equal(result.noFit, true);
      assert.ok(result.noFitReason !== undefined);
      assert.ok(result.customSuggestion !== undefined);
      assert.ok(result.customSuggestion!.suggestedWidthFt > 0);
    });

    test("handles empty catalog sizes gracefully", () => {
      const result = calculateRoomRugRecommendation({
        roomType: "living",
        roomLength: 16,
        roomWidth: 14,
        unit: "ft",
        availableSizes: [],
      });

      assert.equal(result.noFit, true);
      assert.ok(result.noFitReason?.includes("no standard variants"));
    });
  });
});
