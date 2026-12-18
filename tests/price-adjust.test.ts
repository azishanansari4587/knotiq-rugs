import test from "node:test";
import assert from "node:assert/strict";
import { adjustPrice, adjustVariants, planAdjust, validateAdjust, AdjustOptions } from "../lib/price-adjust";

const o = (p: Partial<AdjustOptions>): AdjustOptions => ({ direction: "increase", mode: "percent", value: 10, rounding: "none", ...p });

test("+10% and -10%", () => {
  assert.equal(adjustPrice(1000, o({})), 1100);
  assert.equal(adjustPrice(1000, o({ direction: "decrease" })), 900);
  assert.equal(adjustPrice(86922, o({})), 95614.2);
});

test("+500 and -500 fixed", () => {
  assert.equal(adjustPrice(1000, o({ mode: "fixed", value: 500 })), 1500);
  assert.equal(adjustPrice(1000, o({ mode: "fixed", value: 500, direction: "decrease" })), 500);
});

test("decrease that reaches 0 or below is skipped", () => {
  assert.equal(adjustPrice(400, o({ mode: "fixed", value: 500, direction: "decrease" })), null);
  assert.equal(adjustPrice(500, o({ mode: "fixed", value: 500, direction: "decrease" })), null);
  assert.equal(adjustPrice(1000, o({ mode: "fixed", value: 999.5, direction: "decrease" })), null); // would be 0.5
});

test("0 / empty / NaN price is skipped", () => {
  assert.equal(adjustPrice(0, o({})), null);
  assert.equal(adjustPrice(NaN, o({})), null);
  const r = adjustVariants([{ price: 0 }, { price: 100 }], o({}));
  assert.equal(r.skipped, 1);
  assert.equal(r.changed, 1);
});

test("rounding: nearest 10, nearest 100, ends in 99", () => {
  assert.equal(adjustPrice(1234, o({ rounding: "10" })), 1360); // 1357.4 -> 1360
  assert.equal(adjustPrice(1234, o({ rounding: "100" })), 1400);
  assert.equal(adjustPrice(1234, o({ rounding: "99" })), 1399);
  assert.equal(adjustPrice(1234, o({ rounding: "1" })), 1357);
});

test("rounding never moves against the direction", () => {
  assert.ok(adjustPrice(1399.2, o({ value: 0.01, rounding: "99" }))! >= 1399.2);
  assert.ok(adjustPrice(1204, o({ direction: "decrease", value: 1, rounding: "100" }))! <= 1204);
  assert.ok(adjustPrice(1299, o({ direction: "decrease", value: 0.5, rounding: "99" }))! <= 1299);
});

test("shape / group filter changes only the selected rows", () => {
  const groups = [
    { color: "Ivory", variants: [{ size: "5x8 ft", shape: "Rectangle", price: 1000 }, { size: "6x6 ft", shape: "Round", price: 1000 }] },
    { color: "Grey", variants: [{ size: "5x8 ft", shape: "Rectangle", price: 2000 }] },
  ];
  const rows = planAdjust(groups, o({}), { shapes: ["Round"] });
  assert.deepEqual(rows.map((r) => [r.groupIndex, r.variantIndex, r.newPrice]), [[0, 1, 1100]]);
  const one = planAdjust(groups, o({}), { groupIndex: 1 });
  assert.deepEqual(one.map((r) => r.newPrice), [2200]);
  assert.equal(planAdjust(groups, o({})).length, 3);
});

test("sku, size, stock, shape are unchanged", () => {
  const v = { size: "5x8 ft", shape: "Rectangle", price: 1000, stock: 4, sku: "ABC-101", fulfillmentType: "Make to order" };
  const { variants } = adjustVariants([v], o({}));
  assert.deepEqual({ ...variants[0], price: 0 }, { ...v, price: 0 });
  assert.equal(variants[0].price, 1100);
});

test("invalid options are rejected", () => {
  assert.ok(validateAdjust(o({ direction: "decrease", value: 100 })));
  assert.ok(validateAdjust(o({ direction: "decrease", value: 150 })));
  assert.ok(validateAdjust(o({ value: -5 })));
  assert.ok(validateAdjust(o({ value: NaN })));
  assert.equal(validateAdjust(o({ value: 150 })), null); // +150% is fine
  assert.equal(adjustPrice(1000, o({ direction: "decrease", value: 100 })), null);
});
