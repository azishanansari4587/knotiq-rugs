import test from "node:test";
import assert from "node:assert/strict";
import { moveItem, primaryFirst } from "../lib/image-order";

test("moveItem moves forward and backward", () => {
  assert.deepEqual(moveItem(["a", "b", "c", "d"], 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(moveItem(["a", "b", "c", "d"], 3, 1), ["a", "d", "b", "c"]);
});

test("moveItem ignores same / out of range and does not mutate", () => {
  const src = ["a", "b", "c"];
  assert.deepEqual(moveItem(src, 1, 1), src);
  assert.deepEqual(moveItem(src, -1, 1), src);
  assert.deepEqual(moveItem(src, 0, 9), src);
  moveItem(src, 0, 2);
  assert.deepEqual(src, ["a", "b", "c"]);
});

test("primaryFirst marks only the first photo as primary", () => {
  const out = primaryFirst([{ url: "a", isMain: false }, { url: "b", isMain: true }]);
  assert.deepEqual(out.map((i) => i.isMain), [true, false]);
  assert.deepEqual(primaryFirst([]), []);
});
