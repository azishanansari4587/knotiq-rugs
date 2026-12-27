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
  assert.equal(rows.length, 16); // rectangles only, squares are their own shape
  assert.ok(rows.every((r) => r.shape === "Rectangle" && r.fulfillmentType === "Make to order"));
  assert.equal(rows.find((r) => r.size === "5x8 ft")!.price, 86922);
});

test("deselecting a shape drops its rows, edited prices stay, custom rows stay", () => {
  const both = mergeHandTufted(start, { ...opts, shapes: ["Rectangle", "Round"] });
  assert.equal(both.length, 25);
  const edited = both.map((r) => (r.size === "8x10 ft" ? { ...r, price: 99999 } : r)).concat({ size: "7x7 ft custom", shape: "Rectangle", price: 1, stock: 1, fulfillmentType: "Make to order" });
  const back = mergeHandTufted(edited, opts);
  assert.equal(back.length, 17);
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

import { HAND_KNOTTED_PRICE_LIST, priceKindOf } from "../lib/hand-tufted-price-list";

test("hand-knotted list: 37 rows, no round, prices from the PRICE (INR) column", () => {
  assert.equal(HAND_KNOTTED_PRICE_LIST.length, 37);
  assert.equal(new Set(HAND_KNOTTED_PRICE_LIST.map((r) => r.shape + r.size)).size, 37);
  assert.ok(HAND_KNOTTED_PRICE_LIST.every((r) => r.shape !== "Round"));
  assert.equal(HAND_KNOTTED_PRICE_LIST.find((r) => r.shape === "Runner" && r.size === "2.5x6 ft")!.price, 63450);
});

test("knotted merge uses the knotted prices; round selection alone is left untouched", () => {
  const o = { ...opts, kind: "knotted" as const };
  const rows = mergeHandTufted(start, o);
  assert.equal(rows.length, 16);
  assert.equal(rows.find((r) => r.size === "5x8 ft")!.price, 163839);
  assert.equal(mergeHandTufted(start, { ...o, shapes: ["Round"] }), start);
});

test("switching tufted -> knotted drops the tufted rows and prices (fresh)", () => {
  const tufted = mergeHandTufted(start, { ...opts, shapes: ["Rectangle", "Round"] });
  const rows = mergeHandTufted(tufted, { ...opts, shapes: ["Rectangle", "Round"], kind: "knotted", fresh: true });
  assert.equal(rows.length, 16);
  assert.equal(rows.find((r) => r.size === "5x8 ft")!.price, 163839);
});

test("price kind from category / construction text", () => {
  assert.equal(priceKindOf("Hand-Knotted Rugs"), "knotted");
  assert.equal(priceKindOf("Handtufted"), "tufted");
  assert.equal(priceKindOf("Flat-Weave"), null);
});

test("hand-knotted rows carry delivery days; hand-tufted rows do not", () => {
  const d = (s: string, sh = "Rectangle") => HAND_KNOTTED_PRICE_LIST.find((r) => r.size === s && r.shape === sh)!.deliveryProcess;
  assert.equal(d("2x3 ft"), "25 Days");
  assert.equal(d("6x6 ft", "Square"), "30 Days");
  assert.equal(d("10x14 ft"), "50 Days");
  assert.ok(HAND_KNOTTED_PRICE_LIST.every((r) => r.deliveryProcess));
  assert.ok(HAND_TUFTED_PRICE_LIST.every((r) => !r.deliveryProcess));
  const rows = mergeHandTufted(start, { ...opts, kind: "knotted", deliveryProcess: "2-4 days" });
  assert.equal(rows.find((r) => r.size === "9x12 ft")!.deliveryProcess, "45 Days");
});

test("Square is its own shape: 9 squares in each list, earlier Rectangle squares are replaced, not duplicated", () => {
  assert.equal(HAND_TUFTED_PRICE_LIST.filter((r) => r.shape === "Square").length, 9);
  assert.equal(HAND_KNOTTED_PRICE_LIST.filter((r) => r.shape === "Square").length, 9);
  const old: VariantRow[] = [{ size: "4x4 ft", shape: "Rectangle", price: 1, stock: 3, fulfillmentType: "Make to order" }];
  const rows = mergeHandTufted(old, { ...opts, shapes: ["Square"], kind: "knotted", mode: "fill" });
  assert.equal(rows.length, 9);
  assert.equal(rows[0].shape, "Square");
  assert.equal(rows[0].price, 69157);
  assert.equal(rows[0].stock, 3);
});

import { HAND_WOVEN_PRICE_LIST } from "../lib/hand-tufted-price-list";

test("hand-woven list: 35 rows (19 rect, 9 square, 7 runner), woven prices, no days", () => {
  const n = (sh: string) => HAND_WOVEN_PRICE_LIST.filter((r) => r.shape === sh).length;
  assert.deepEqual([n("Rectangle"), n("Square"), n("Runner")], [19, 9, 7]);
  assert.equal(new Set(HAND_WOVEN_PRICE_LIST.map((r) => r.shape + r.size)).size, 35);
  assert.equal(HAND_WOVEN_PRICE_LIST.find((r) => r.size === "2x3 ft")!.price, 10422);
  assert.equal(HAND_WOVEN_PRICE_LIST.find((r) => r.size === "12x14 ft")!.price, 346128);
  assert.ok(HAND_WOVEN_PRICE_LIST.every((r) => !r.deliveryProcess));
  assert.equal(priceKindOf("Hand-Woven Rugs"), "woven");
  assert.equal(priceKindOf("Handwoven"), "woven");
  assert.equal(priceKindOf("Hand-Loom Rugs"), "woven");
});
