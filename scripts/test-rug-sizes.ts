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
// Real admin-typed formats
const mixed = [
  { size: "2 x 3 ft (60 x 90 cm)", shape: "Irregular", color: "A" },
  { size: "90 × 150 CM / 3 x 5 ft", shape: "Rectangle", color: "A" },
  { size: "150x240 cm", shape: "Rectangle", color: "A" },
  { size: "6'x9'", shape: "Rectangle", color: "A" },
  { size: '120 × 180 CM / 47" × 71"', shape: "Rectangle", color: "A" },
  { size: '18" x 18"', shape: "Sample", color: "A" },
];
assert.deepStrictEqual(getDbSizesForShape(mixed, "Irregular", "A"), [{ size_ft: "2 x 3", size_cm: "60 x 90" }]);
assert.deepStrictEqual(
  getDbSizesForShape(mixed, "Rectangle", "A"),
  [
    { size_ft: "3 x 5", size_cm: "90 x 150" },
    { size_ft: "4 x 6", size_cm: "120 x 180" },
    { size_ft: "5 x 8", size_cm: "150 x 240" },
    { size_ft: "6 x 9", size_cm: "180 x 270" },
  ]
);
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

// Round rugs show diameter, other shapes keep W x L
{
  const { formatRugSizeDescription } = require("../lib/rug-sizes");
  assert.equal(formatRugSizeDescription({ shape: "Round", size_ft: "2 x 2", size_cm: "60 x 60" }), "Round - 2 ft diameter (60 cm)");
  assert.equal(formatRugSizeDescription({ shape: "Rectangle", size_ft: "5 x 8", size_cm: "150 x 240" }), "Rectangle - 5 x 8 ft (150 x 240 cm)");
}

// admin matrix order: small -> large, Sample first, junk last
{
  const { sortVariantsBySize } = require("../lib/rug-sizes");
  const out = sortVariantsBySize([
    { size: "10 × 14 FT" }, { size: "2 × 3 FT" }, { size: "" }, { size: "1.5 x 1.5 FT" }, { size: "7 × 9 FT" }, { size: "150x240 cm" },
  ]).map((r: { size: string }) => r.size);
  assert.deepEqual(out, ["1.5 x 1.5 FT", "2 × 3 FT", "150x240 cm", "7 × 9 FT", "10 × 14 FT", ""]);
}

// cart selection (description string) must hit the existing admin variant, not create a new one
{
  const { matchVariantBySize } = require("../lib/rug-sizes");
  const vs = [
    { color: "Ivory", size: "2 × 3 FT", shape: "Rectangle" },
    { color: "Ivory", size: "2 × 3 FT", shape: "Round" },
    { color: "Ivory", size: "7 × 9 FT", shape: "Rectangle" },
  ];
  assert.equal(matchVariantBySize(vs, "Ivory", "Rectangle - 2 x 3 ft (60 x 90 cm)", "Rectangle"), vs[0]);
  assert.equal(matchVariantBySize(vs, "ivory", "Round - 2 x 3 ft (60 x 90 cm)", "Round"), vs[1]);
  assert.equal(matchVariantBySize(vs, "Ivory", "7x9 ft", null), vs[2]);
  assert.equal(matchVariantBySize(vs, "Navy", "Rectangle - 2 x 3 ft", "Rectangle"), null);
  assert.equal(matchVariantBySize(vs, "Ivory", "Rectangle - 3 x 5 ft (90 x 150 cm)", "Rectangle"), null);
}
