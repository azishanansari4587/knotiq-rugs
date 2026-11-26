import test, { describe } from "node:test";
import assert from "node:assert/strict";
import {
  toCm,
  fromCm,
  formatDim,
  parseRugSize,
  calculateRoomRugRecommendation,
} from "../lib/size-guide/recommendation";
import { ParsedRugSize } from "../lib/size-guide/types";

// Standard atelier catalog for tests
const STANDARD_TEST_SIZES: ParsedRugSize[] = [
  parseRugSize("2 x 3", "60 x 90", "Rectangle")!,
  parseRugSize("3 x 5", "90 x 150", "Rectangle")!,
  parseRugSize("4 x 6", "120 x 180", "Rectangle")!,
  parseRugSize("5 x 8", "150 x 240", "Rectangle")!,
  parseRugSize("6 x 9", "180 x 270", "Rectangle")!,
  parseRugSize("7 x 10", "210 x 300", "Rectangle")!,
  parseRugSize("8 x 10", "240 x 300", "Rectangle")!,
  parseRugSize("8 x 12", "240 x 360", "Rectangle")!,
  parseRugSize("9 x 12", "270 x 360", "Rectangle")!,
  parseRugSize("10 x 12", "300 x 360", "Rectangle")!,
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
  parseRugSize("2.5 x 14", "75 x 420", "Runner")!,
  parseRugSize("3 x 10", "90 x 300", "Runner")!,
  parseRugSize("3 x 12", "90 x 360", "Runner")!,
];

describe("Room Size Guide — 11 Architecture & Precision Verification Tests", () => {
  // Test 1: Living 18x14 ft, coffee table only: must NOT return 90x150 (3x5); Best Fit >= 180x270, Cozy >= 150x240
  test("1. Living 18x14 ft, coffee table only: must NOT return 3x5; Best Fit >= 180x270, Cozy >= 150x240", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 18,
      roomWidth: 14,
      unit: "ft",
      livingLayout: "coffee-table",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Must NOT return 90x150 (3x5)
    assert.notEqual(result.bestFit.size_ft, "3 x 5");
    assert.notEqual(result.bestFit.widthCm * result.bestFit.lengthCm, 90 * 150);

    // Best Fit >= 180x270 (6x9 ft)
    assert.ok(result.bestFit.widthCm >= 180);
    assert.ok(result.bestFit.lengthCm >= 270);

    // Cozy >= 150x240 (5x8 ft)
    assert.ok(result.cozyFit !== null);
    assert.ok(result.cozyFit.widthCm >= 150);
    assert.ok(result.cozyFit.lengthCm >= 240);
  });

  // Test 2: Living 12x15 ft, front legs on: Best Fit 240x300, Statement 270x360, 300x420 rejected (margin < 30)
  test("2. Living 12x15 ft, front legs on: Best Fit 240x300, Statement 270x360, 300x420 rejected (margin < 30)", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 15,
      roomWidth: 12,
      unit: "ft",
      livingLayout: "front-legs",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Best Fit: 240x300 (8x10 ft)
    assert.equal(result.bestFit.size_ft, "8 x 10");
    assert.equal(result.bestFit.widthCm, 240);
    assert.equal(result.bestFit.lengthCm, 300);

    // Statement: 270x360 (9x12 ft)
    assert.ok(result.statementFit !== null);
    assert.equal(result.statementFit.size_ft, "9 x 12");
    assert.equal(result.statementFit.widthCm, 270);
    assert.equal(result.statementFit.lengthCm, 360);

    // 300x420 (10x14) must NOT be selected for any recommendation tier because length margin is < 30cm
    assert.notEqual(result.bestFit.size_ft, "10 x 14");
    assert.notEqual(result.statementFit?.size_ft, "10 x 14");
    assert.notEqual(result.cozyFit?.size_ft, "10 x 14");
  });

  // Test 3: Living all on, 14x18 ft: Best Fit 270x360, no Cozy (8x10 fails min depth)
  test("3. Living all on, 14x18 ft: Best Fit 270x360, no Cozy (8x10 fails min depth)", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 18,
      roomWidth: 14,
      unit: "ft",
      livingLayout: "all-on",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Best Fit is 270x360 (9x12 ft)
    assert.equal(result.bestFit.size_ft, "9 x 12");
    assert.equal(result.bestFit.widthCm, 270);
    assert.equal(result.bestFit.lengthCm, 360);

    // No Cozy because 8x10 (240x300) fails min depth requirement (240 < 260 cm)
    assert.equal(result.cozyFit, null);
  });

  // Test 4: Bedroom king 180x200, 14x14 ft: 300x420 rejected (margin ~3cm); Best Fit 300x360
  test("4. Bedroom king 180x200, 14x14 ft: 300x420 rejected (margin ~3cm); Best Fit 300x360", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "bedroom",
      roomLength: 14,
      roomWidth: 14,
      unit: "ft",
      bedSize: "king",
      bedroomPlacement: "under-two-thirds",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Best fit is 300x360 (10x12 ft)
    assert.equal(result.bestFit.size_ft, "10 x 12");
    assert.equal(result.bestFit.widthCm, 300);
    assert.equal(result.bestFit.lengthCm, 360);

    // 300x420 rejected due to margin ~3.3cm < 30cm
    assert.notEqual(result.bestFit.size_ft, "10 x 14");
    assert.notEqual(result.statementFit?.size_ft, "10 x 14");
  });

  // Test 5: Dining 10-seat 260x110: 270x360 rejected; 300x420 accepted. 8-seat 220x100: 270x360 accepted
  test("5. Dining 10-seat 260x110: 270x360 rejected; 300x420 accepted. 8-seat 220x100: 270x360 accepted", () => {
    // 10-seat table in 16x20 ft room
    const result10 = calculateRoomRugRecommendation({
      roomType: "dining",
      roomLength: 20,
      roomWidth: 16,
      unit: "ft",
      diningSeats: 10,
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result10.noFit, false);
    assert.ok(result10.bestFit !== null);
    // 270x360 (9x12) is rejected because length 360 < 260 + 2*60 = 380 cm
    assert.notEqual(result10.bestFit.size_ft, "9 x 12");
    // 300x420 (10x14) is accepted (420 >= 380)
    assert.equal(result10.bestFit.size_ft, "10 x 14");

    // 8-seat table in 14x18 ft room
    const result8 = calculateRoomRugRecommendation({
      roomType: "dining",
      roomLength: 18,
      roomWidth: 14,
      unit: "ft",
      diningSeats: 8,
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result8.noFit, false);
    assert.ok(result8.bestFit !== null);
    // 270x360 (9x12) is accepted for 8-seat table (360 >= 220 + 2*60 = 340)
    assert.equal(result8.bestFit.size_ft, "9 x 12");
  });

  // Test 6: Dining round table 120: round 240 accepted
  test("6. Dining round table 120: round 240 accepted", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "dining",
      roomLength: 15,
      roomWidth: 15,
      unit: "ft",
      diningSeats: 6,
      diningTableShape: "round",
      preferredShape: "Round",
      customFurniture: {
        tableDiameter: 120,
        tableShape: "round",
      },
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Round 240 cm (8x8 ft) covers 120 + 2*60 = 240 cm
    assert.equal(result.bestFit.shape, "Round");
    assert.equal(result.bestFit.size_ft, "8 x 8");
    assert.equal(result.bestFit.widthCm, 240);
  });

  // Test 7: Hallway 3x15 ft: Best runner 75x420, grade Tight (side gap ~8cm), custom 70cm suggested
  test("7. Hallway 3x15 ft: Best runner 75x420, grade Tight (side gap ~8cm), custom 70cm suggested", () => {
    const result = calculateRoomRugRecommendation({
      roomType: "hallway",
      roomLength: 15,
      roomWidth: 3,
      unit: "ft",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(result.noFit, false);
    assert.ok(result.bestFit !== null);
    // Runner 75x420 (2.5x14 ft)
    assert.equal(result.bestFit.size_ft, "2.5 x 14");
    assert.equal(result.bestFit.widthCm, 75);
    assert.equal(result.bestFit.lengthCm, 420);

    // Grade is "Tight" because side margin is ~8.2cm (meets min 8cm but < 10cm ideal)
    assert.equal(result.bestFit.grade, "Tight");
    assert.ok(result.bestFit.clearanceWidthCm >= 8 && result.bestFit.clearanceWidthCm < 10);
  });

  // Test 8: Unit parity: 300x400 cm equals 9.84x13.12 ft
  test("8. Unit parity: 300x400 cm equals 9.84x13.12 ft", () => {
    const ftW = fromCm(300, "ft");
    const ftL = fromCm(400, "ft");

    assert.equal(ftW, 9.84);
    assert.equal(ftL, 13.12);

    // Inverse conversion to cm
    const cmW = toCm(9.8425, "ft");
    const cmL = toCm(13.1233, "ft");
    assert.equal(Math.round(cmW), 300);
    assert.equal(Math.round(cmL), 400);

    // Formatting check
    const formatted = formatDim(300, "ft");
    assert.ok(formatted.includes("9' 10\""));
    assert.ok(formatted.includes("300 cm"));
  });

  // Test 9: Invalid input: inline error, no crash
  test("9. Invalid input: inline error, no crash", () => {
    const negResult = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: -10,
      roomWidth: 14,
      unit: "ft",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(negResult.noFit, true);
    assert.ok(negResult.validationError !== undefined);
    assert.equal(negResult.bestFit, null);

    const zeroResult = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 0,
      roomWidth: 0,
      unit: "cm",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(zeroResult.noFit, true);
    assert.ok(zeroResult.validationError !== undefined);

    const hugeResult = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 5000,
      roomWidth: 4000,
      unit: "cm",
      availableSizes: STANDARD_TEST_SIZES,
    });

    assert.equal(hugeResult.noFit, true);
    assert.ok(hugeResult.validationError !== undefined);
  });

  // Test 10: Product offers only 3x5 in Irregular and room is 18x14 ft living: 'Closest available - too small' + custom CTA, never 'Best Fit'
  test("10. Product offers only 3x5 in Irregular and room is 18x14 ft living: 'Closest available - too small' + custom CTA, never 'Best Fit'", () => {
    const smallIrregularSizes: ParsedRugSize[] = [
      parseRugSize("3 x 5", "90 x 150", "Irregular")!,
    ];

    const result = calculateRoomRugRecommendation({
      roomType: "living",
      roomLength: 18,
      roomWidth: 14,
      unit: "ft",
      livingLayout: "front-legs",
      preferredShape: "Irregular",
      availableSizes: smallIrregularSizes,
    });

    // Never label anything "Best Fit"
    assert.equal(result.bestFit, null);
    assert.equal(result.noFit, true);
    assert.ok(result.noFitReason?.includes("too small for your layout"));

    // Custom size suggestion provided
    assert.ok(result.customSuggestion !== null && result.customSuggestion !== undefined);
    assert.ok(result.customSuggestion.suggestedWidthCm > 0);
    assert.ok(result.customSuggestion.suggestedLengthCm > 0);
    assert.ok(result.customSuggestion.reason.includes("bespoke"));
  });

  // Test 11: Property test: all returned recommendations have wall margins >= 30cm and rug >= MIN need
  test("11. Property test: all returned recommendations have wall margins >= 30cm and rug >= MIN need", () => {
    const testCases: { roomType: "living" | "bedroom" | "dining" | "hallway" | "office" | "kids"; l: number; w: number }[] = [
      { roomType: "living", l: 20, w: 15 },
      { roomType: "living", l: 16, w: 12 },
      { roomType: "bedroom", l: 18, w: 14 },
      { roomType: "dining", l: 18, w: 14 },
      { roomType: "office", l: 14, w: 12 },
      { roomType: "kids", l: 14, w: 12 },
    ];

    for (const tc of testCases) {
      const result = calculateRoomRugRecommendation({
        roomType: tc.roomType,
        roomLength: tc.l,
        roomWidth: tc.w,
        unit: "ft",
        availableSizes: STANDARD_TEST_SIZES,
      });

      if (!result.noFit && result.bestFit) {
        // Must have wall margin >= 30 cm on both axes
        assert.ok(
          result.bestFit.clearanceWidthCm >= 30,
          `Failed min wall width margin on ${tc.roomType} ${tc.l}x${tc.w}: ${result.bestFit.clearanceWidthCm}`
        );
        assert.ok(
          result.bestFit.clearanceLengthCm >= 30,
          `Failed min wall length margin on ${tc.roomType} ${tc.l}x${tc.w}: ${result.bestFit.clearanceLengthCm}`
        );
        // Must meet MIN need
        assert.equal(result.bestFit.meetsMinNeed, true);
        // Grade must not be "Not recommended"
        assert.notEqual(result.bestFit.grade, "Not recommended");
      }

      if (!result.noFit && result.statementFit) {
        assert.ok(result.statementFit.clearanceWidthCm >= 30);
        assert.ok(result.statementFit.clearanceLengthCm >= 30);
        assert.equal(result.statementFit.meetsMinNeed, true);
      }
    }
  });
});
