import assert from "node:assert";
import { verifyRugSizes, RUG_SIZES, getDbSizesForShape } from "../lib/rug-sizes";

// DB-only size dropdown: only this product's variants, filtered, deduped, sorted
const db = [
  { size: "8x10 ft", shape: "Rectangle", color: "Ivory" },
  { size: "5x8 ft", shape: "Rectangle", color: "Ivory" },
  { size: "5 x 8", shape: "Rectangle", color: "Ivory" }, // duplicate
  { size: "9x12 ft", shape: "Rectangle", color: "Navy" }, // other color
  { size: "6x6 ft", shape: "Round", color: "Ivory" },
  { size: 'Sample 18" x 18"', shape: "Rectangle", color: "Ivory" },
  { size: "Rectangle - Custom 7 x 7 ft", shape: "Rectangle", color: "Ivory" },
  { size: "2.5x10 ft", shape: "Runners", color: "Ivory" },
];
assert.deepStrictEqual(
  getDbSizesForShape(db, "Rectangle", "Ivory").map((v) => v.size_ft),
  ["5 x 8", "8 x 10"]
);
assert.deepStrictEqual(getDbSizesForShape(db, "Rectangle").map((v) => v.size_ft), ["5 x 8", "8 x 10", "9 x 12"]);
assert.deepStrictEqual(getDbSizesForShape(db, "Round", "Ivory").map((v) => v.size_cm), ["180 x 180"]);
assert.deepStrictEqual(getDbSizesForShape(db, "Runner", "Ivory").map((v) => v.size_ft), ["2.5 x 10"]);
assert.deepStrictEqual(getDbSizesForShape([], "Rectangle"), []);
assert.deepStrictEqual(getDbSizesForShape(undefined, "Round"), []);

const result = verifyRugSizes();
console.log("Rug sizes verification result:", result);
if (!result.valid) {
  console.error("Verification failed with errors:", result.errors);
  process.exit(1);
} else {
  console.log("Self-check passed successfully! All", RUG_SIZES.reduce((acc, g) => acc + g.variants.length, 0), "variants verified.");
  process.exit(0);
}
