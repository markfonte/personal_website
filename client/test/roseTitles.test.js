import { test } from "node:test";
import assert from "node:assert/strict";
import { nextTitle, titleFor } from "../src/wedding/roseTitles.js";

test("a title starts at its number of roses and lasts until the next one", () => {
  assert.equal(titleFor(0), undefined);
  assert.equal(titleFor(1), "Rosebud");
  assert.equal(titleFor(11), "Rosebud");
  assert.equal(titleFor(12), "Hopeless Romantic");
  assert.equal(titleFor(1000000), "Married to This Button");
});

test("progress runs from one title to the next, and stays full after the last one", () => {
  assert.deepEqual(nextTitle(0), { left: 1, progress: 0 });
  assert.deepEqual(nextTitle(1), { left: 11, progress: 0 });
  assert.deepEqual(nextTitle(75), { left: 25, progress: 50 });
  assert.deepEqual(nextTitle(10000), { left: 0, progress: 100 });
});
