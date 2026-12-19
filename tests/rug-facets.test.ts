import test from "node:test";
import assert from "node:assert/strict";
import { filterProducts } from "../lib/product-filters";
import { buildFacets } from "../lib/rug-facets";

const rug = (o: any) => ({ name: "Rug", description: "", variants: [], specs: [], ...o });
const a = rug({ name: "Cloud", material: "100% New Zealand wool", construction: "Hand-Tufted", variants: [{ size: "5x8 ft", shape: "Rectangle" }, { size: "6x6 ft", shape: "Round" }] });
const b = rug({ name: "Hand-knotted Silk", material: "Art silk on cotton warp", construction: "Hand-Knotted", variants: [{ size: "12x3 ft", shape: "Runner" }] });
const c = rug({ name: "Plain", description: "soft wool feel", variants: [{ size: "2x3 ft" }] });

test("size is exact, not substring", () => {
  assert.equal(filterProducts([b], { sizes: ["2x3 ft"] }).length, 0);
  assert.equal(filterProducts([c], { sizes: ["2x3 ft"] }).length, 1);
  assert.equal(filterProducts([a], { sizes: ["6' Round"] }).length, 1);
});
test("shape + size on same variant", () => {
  assert.equal(filterProducts([a], { shapes: ["Round"], sizes: ["5x8 ft"] }).length, 0);
  assert.equal(filterProducts([a], { shapes: ["Rectangle"], sizes: ["5x8 ft"] }).length, 1);
});
test("material uses fibre fields, cotton warp is not face material", () => {
  assert.equal(filterProducts([a, b], { materials: ["Wool"] }).length, 1);
  assert.equal(filterProducts([b], { materials: ["Cotton"] }).length, 0);
  assert.equal(filterProducts([b], { materials: ["Viscose"] }).length, 1);
});
test("construction ignores product name", () => {
  assert.equal(filterProducts([a, b], { construction: ["Hand-Knotted"] }).length, 1);
});
test("facets only list options with products", () => {
  const f = buildFacets([a, b]);
  assert.deepEqual(f.shapes.map((x) => x.value), ["Rectangle", "Round", "Runner"]);
  assert.equal(f.construction.length, 2);
});

test("price range matches any variant", () => {
  const p = rug({ variants: [{ size: "5x8 ft", price: 10000 }, { size: "8x10 ft", price: 30000 }] });
  assert.equal(filterProducts([p], { minPrice: 25000 }).length, 1);
  assert.equal(filterProducts([p], { minPrice: 11000, maxPrice: 20000 }).length, 0);
  assert.equal(buildFacets([p]).price?.max, 30000);
});
test("style falls back to description; material to name/description", () => {
  const p = rug({ description: "A minimalist abstract design in wool", variants: [] });
  assert.deepEqual(buildFacets([p]).styles.map((x) => x.value), ["Abstract", "Minimalist"]);
  assert.equal(filterProducts([p], { materials: ["Wool"] }).length, 1);
});
