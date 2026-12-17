import test from "node:test";
import assert from "node:assert/strict";
import { assignSkus, mergeHandTufted, skuPrefix, HAND_TUFTED_PRICE_LIST, VariantRow } from "../lib/hand-tufted-price-list";

const opts = { shapes: ["Rectangle"], fulfillmentType: "Make to order", deliveryProcess: "", mode: "auto" as const };
const start: VariantRow[] = [{ size: "5x8 ft", shape: "Rectangle", price: 0, stock: 0, fulfillmentType: "Ready to ship", sku: "" }];

test("list has 46 unique size/shape rows", () => {
  assert.equal(HAND_TUFTED_PRICE_LIST.length, 46);
  assert.equal(new Set(HAND_TUFTED_PRICE_LIST.map((r) => r.shape + r.size)).size, 46);
});

test("only the selected shape is inserted, with list price and production model", () => {
  const rows = mergeHandTufted(start, opts);
  assert.equal(rows.length, 25); // 16 rectangle + 9 square
  assert.ok(rows.every((r) => r.shape === "Rectangle" && r.fulfillmentType === "Make to order"));
  assert.equal(rows.find((r) => r.size === "5x8 ft")!.price, 86922);
});

test("deselecting a shape drops its rows, edited prices stay, custom rows stay", () => {
  const both = mergeHandTufted(start, { ...opts, shapes: ["Rectangle", "Round"] });
  assert.equal(both.length, 34);
  const edited = both.map((r) => (r.size === "8x10 ft" ? { ...r, price: 99999 } : r)).concat({ size: "7x7 ft custom", shape: "Rectangle", price: 1, stock: 1, fulfillmentType: "Make to order" });
  const back = mergeHandTufted(edited, opts);
  assert.equal(back.length, 26);
  assert.equal(back.find((r) => r.size === "8x10 ft")!.price, 99999);
});

test("fill mode overwrites prices and keeps other shapes", () => {
  const rows = mergeHandTufted([{ ...start[0], price: 1 }, { size: "6x6 ft", shape: "Round", price: 5, stock: 1, fulfillmentType: "Ready to ship" }], { ...opts, mode: "fill" });
  assert.equal(rows.find((r) => r.size === "5x8 ft")!.price, 86922);
  assert.ok(rows.some((r) => r.shape === "Round" && r.price === 5));
});

test("no listed shape selected leaves rows untouched", () => {
  assert.equal(mergeHandTufted(start, { ...opts, shapes: ["Irregular"] }), start);
});

test("SKUs: AOMR-101.. for product 1, 201.. for product 2, hand-typed SKU kept", () => {
  assert.equal(skuPrefix("Aurelia Organic Mosaic Rug"), "AOMR");
  const g = [{ variants: [{ ...start[0], sku: "" }, { ...start[0], sku: "AGRA-SLK-5X8" }, { ...start[0], sku: "OLD-101" }] }];
  assert.deepEqual(assignSkus(g, "Aurelia Organic Mosaic Rug", 1)[0].variants.map((v) => v.sku), ["AOMR-101", "AGRA-SLK-5X8", "AOMR-102"]);
  assert.equal(assignSkus(g, "Aurelia Organic Mosaic Rug", 2)[0].variants[0].sku, "AOMR-201");
  assert.equal(assignSkus(g, "", 1), g);
});
