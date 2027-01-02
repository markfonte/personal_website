import { test } from "node:test";
import assert from "node:assert/strict";
import { columnRatio, photoColumns, shuffled } from "../src/shared/photoColumns.js";

const wide = { width: 1600, height: 1200 };
const tall = { width: 1200, height: 1600 };

test("wide photos share a column in pairs, and tall ones stand alone", () => {
  const [first, second, third] = [1, 2, 3].map((id) => ({ ...wide, id }));
  assert.deepEqual(photoColumns([first, tall, second, tall, third]), [[first, second], [tall], [tall], [third]]);
  assert.deepEqual(photoColumns([]), []);
});

test("in one row, every photo stands alone", () => {
  assert.deepEqual(photoColumns([wide, wide, tall], true), [[wide], [wide], [tall]]);
});

test("shuffling keeps every photo and leaves the original list alone", (t) => {
  const list = [1, 2, 3, 4];
  t.mock.method(Math, "random", () => 0);
  assert.deepEqual(shuffled(list), [2, 3, 4, 1]);
  t.mock.method(Math, "random", () => 0.999);
  assert.deepEqual(shuffled(list), list);
  assert.deepEqual(list, [1, 2, 3, 4]);
});

test("a column is just wide enough to show its photos whole", () => {
  assert.equal(columnRatio([tall]), 0.75);
  // At 300px wide, two 4:3 photos are 225px tall each.
  assert.equal(columnRatio([wide, wide]), 300 / 450);
});
