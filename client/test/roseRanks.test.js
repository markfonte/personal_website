import { test } from "node:test";
import assert from "node:assert/strict";
import { badgeFor, nextRank } from "../src/wedding/roseRanks.js";

test("a rank starts at its number of roses and lasts until the next one", () => {
  assert.equal(badgeFor(0), undefined);
  assert.equal(badgeFor(1).name, "Rosebud");
  assert.equal(badgeFor(11).name, "Rosebud");
  assert.equal(badgeFor(12).name, "Hopeless Romantic");
  assert.equal(badgeFor(1000000).name, "Married to This Button");
});

test("progress runs from one rank to the next, and stays full after the last one", () => {
  assert.deepEqual(nextRank(0), { left: 1, progress: 0 });
  assert.deepEqual(nextRank(1), { left: 11, progress: 0 });
  assert.deepEqual(nextRank(75), { left: 25, progress: 50 });
  assert.deepEqual(nextRank(10000), { left: 0, progress: 100 });
});
