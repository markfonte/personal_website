import { test } from "node:test";
import assert from "node:assert/strict";
import { badgeFor, nextTitle } from "../src/wedding/roseTitles.js";

test("a title starts at its number of roses and lasts until the next one", () => {
  assert.equal(badgeFor(0), undefined);
  assert.equal(badgeFor(1).title, "Rosebud");
  assert.equal(badgeFor(11).title, "Rosebud");
  assert.equal(badgeFor(12).title, "Hopeless Romantic");
  assert.equal(badgeFor(1000000).title, "Married to This Button");
});

test("progress runs from one title to the next, and stays full after the last one", () => {
  assert.deepEqual(nextTitle(0), { left: 1, progress: 0 });
  assert.deepEqual(nextTitle(1), { left: 11, progress: 0 });
  assert.deepEqual(nextTitle(75), { left: 25, progress: 50 });
  assert.deepEqual(nextTitle(10000), { left: 0, progress: 100 });
});
